import hashlib
import hmac
import secrets
from datetime import datetime, timedelta
from functools import wraps
from flask import g, request, session
from werkzeug.security import check_password_hash, generate_password_hash

from backend.utils.db import get_db
from backend.utils.helpers import send_json

MIN_PASSWORD_LENGTH = 8


def hash_password(password: str) -> str:
    return generate_password_hash(password, method='scrypt')


def verify_password(password: str, stored_hash: str) -> bool:
    if not password or not stored_hash:
        return False
    try:
        return check_password_hash(stored_hash, password)
    except (ValueError, TypeError):
        return False


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(str(raw_token or '').encode('utf-8')).hexdigest()


def get_csrf_token() -> str:
    token = session.get('csrf_token')
    if not token:
        token = secrets.token_urlsafe(32)
        session['csrf_token'] = token
    return token


def rotate_csrf_token() -> str:
    token = secrets.token_urlsafe(32)
    session['csrf_token'] = token
    return token


def validate_csrf_request():
    if request.method not in ('POST', 'PUT', 'PATCH', 'DELETE'):
        return None
    if not request.path.startswith('/api/'):
        return None
    expected = session.get('csrf_token') or ''
    provided = request.headers.get('X-CSRF-Token') or ''
    if not expected or not provided or not hmac.compare_digest(expected, provided):
        return send_json({
            'errorCode': 'CSRF_INVALID',
            'error': 'Invalid or missing security token. Please refresh the page and try again.',
        }, 403)
    return None


def _client_ip() -> str:
    return (request.remote_addr or 'unknown')[:64]


def check_rate_limit(
    conn,
    action: str,
    email: str = '',
    max_per_email_ip: int = 5,
    max_per_ip: int = 20,
    window_minutes: int = 15,
) -> tuple[bool, int]:
    """Return (allowed, retry_after_seconds)."""
    ip_addr = _client_ip()
    cutoff = (datetime.now() - timedelta(minutes=window_minutes)).strftime('%Y-%m-%d %H:%M:%S')
    norm_email = str(email or '').strip().lower()

    with conn.cursor() as cur:
        if norm_email:
            cur.execute(
                "SELECT COUNT(*) AS cnt, MIN(attempted_at) AS oldest FROM login_attempts "
                "WHERE action = %s AND email = %s AND ip_address = %s AND attempted_at >= %s",
                (action, norm_email, ip_addr, cutoff),
            )
            row = cur.fetchone()
            if row and int(row['cnt']) >= max_per_email_ip:
                return False, _retry_seconds(row.get('oldest'), window_minutes)

        cur.execute(
            "SELECT COUNT(*) AS cnt, MIN(attempted_at) AS oldest FROM login_attempts "
            "WHERE action = %s AND ip_address = %s AND attempted_at >= %s",
            (action, ip_addr, cutoff),
        )
        row_ip = cur.fetchone()
        if row_ip and int(row_ip['cnt']) >= max_per_ip:
            return False, _retry_seconds(row_ip.get('oldest'), window_minutes)

    return True, 0


def _retry_seconds(oldest, window_minutes: int) -> int:
    if not oldest:
        return window_minutes * 60
    if isinstance(oldest, str):
        try:
            oldest = datetime.strptime(oldest[:19], '%Y-%m-%d %H:%M:%S')
        except ValueError:
            return window_minutes * 60
    remaining = int((oldest + timedelta(minutes=window_minutes) - datetime.now()).total_seconds())
    return max(1, remaining)


def record_attempt(conn, action: str, email: str = '', retention_hours: int = 24):
    ip_addr = _client_ip()
    now = datetime.now()
    norm_email = str(email or '').strip().lower()[:160]
    prune_before = (now - timedelta(hours=retention_hours)).strftime('%Y-%m-%d %H:%M:%S')
    with conn.cursor() as cur:
        cur.execute(
            "INSERT INTO login_attempts (action, email, ip_address, attempted_at) VALUES (%s, %s, %s, %s)",
            (action, norm_email, ip_addr, now.strftime('%Y-%m-%d %H:%M:%S')),
        )
        cur.execute("DELETE FROM login_attempts WHERE attempted_at < %s", (prune_before,))
    conn.commit()


def clear_attempts(conn, action: str, email: str):
    ip_addr = _client_ip()
    norm_email = str(email or '').strip().lower()[:160]
    with conn.cursor() as cur:
        cur.execute(
            "DELETE FROM login_attempts WHERE action = %s AND email = %s AND ip_address = %s",
            (action, norm_email, ip_addr),
        )
    conn.commit()


def _is_expired(expires_at) -> bool:
    if not expires_at:
        return True
    if isinstance(expires_at, str):
        try:
            expires_at = datetime.strptime(expires_at[:19], '%Y-%m-%d %H:%M:%S')
        except ValueError:
            return True
    return expires_at < datetime.now()


def is_datetime_expired(expires_at) -> bool:
    return _is_expired(expires_at)


def get_authenticated_user(conn):
    token = session.get('session_token') or ''
    if not token:
        return None

    with conn.cursor() as cur:
        cur.execute(
            "SELECT s.id AS sid, s.expires_at, u.* "
            "FROM sessions s JOIN users u ON u.id = s.user_id "
            "WHERE s.id = %s LIMIT 1",
            (token,),
        )
        row = cur.fetchone()

    if not row:
        return None

    if _is_expired(row.get('expires_at')) or row.get('account_status') != 'active':
        with conn.cursor() as cur:
            cur.execute('DELETE FROM sessions WHERE id = %s', (token,))
        conn.commit()
        session.clear()
        return None

    row.pop('password_hash', None)
    return row


def create_user_session(conn, user_id: str, remember_me: bool = False) -> tuple[str, str]:
    token = secrets.token_hex(32)
    ttl_seconds = (7 * 86400) if remember_me else 86400
    expires_at = (datetime.now() + timedelta(seconds=ttl_seconds)).strftime('%Y-%m-%d %H:%M:%S')

    ip_addr = _client_ip()
    user_agent = (request.headers.get('User-Agent') or '')[:250]

    with conn.cursor() as cur:
        cur.execute(
            'INSERT INTO sessions (id, user_id, ip_address, user_agent, expires_at) VALUES (%s, %s, %s, %s, %s)',
            (token, user_id, ip_addr, user_agent, expires_at),
        )
    conn.commit()

    session.clear()
    session['session_token'] = token
    session['user_id'] = user_id
    session.permanent = bool(remember_me)
    csrf_token = rotate_csrf_token()
    return token, csrf_token


def destroy_current_session(conn) -> str:
    token = session.get('session_token') or ''
    if token:
        with conn.cursor() as cur:
            cur.execute('DELETE FROM sessions WHERE id = %s', (token,))
        conn.commit()
    session.clear()
    return rotate_csrf_token()


def require_auth(allowed_roles=None):
    """Decorator enforcing server-side authentication and optional role whitelist."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            conn = get_db()
            user = get_authenticated_user(conn)
            if not user:
                return send_json({'errorCode': 'UNAUTHORIZED', 'error': 'Authentication required.'}, 401)
            if allowed_roles and user['role_id'] not in allowed_roles:
                return send_json({'errorCode': 'FORBIDDEN', 'error': 'You do not have permission for this action.'}, 403)
            g.current_user = user
            return fn(*args, **kwargs)
        return wrapper
    return decorator
