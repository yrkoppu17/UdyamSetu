import logging
import re
import secrets
from datetime import datetime, timedelta
from flask import Blueprint, g, request, session
from backend.services.email_service import EmailNotConfiguredError, app_base_url, is_email_configured, send_email
from backend.utils.db import get_db, transaction
from backend.utils.helpers import add_activity_log, format_user_payload, read_json_input, send_json
from backend.utils.security import (
    MIN_PASSWORD_LENGTH,
    check_rate_limit,
    clear_attempts,
    create_user_session,
    destroy_current_session,
    get_authenticated_user,
    get_csrf_token,
    hash_password,
    hash_token,
    is_datetime_expired,
    record_attempt,
    require_auth,
    verify_password,
)

logger = logging.getLogger(__name__)
auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')
_EMAIL_RE = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')

VERIFY_TOKEN_HOURS = 24
RESET_TOKEN_MINUTES = 30


def _issue_verification_token(conn, user_id: str) -> str:
    raw = secrets.token_urlsafe(32)
    token_hash = hash_token(raw)
    expires_at = (datetime.now() + timedelta(hours=VERIFY_TOKEN_HOURS)).strftime('%Y-%m-%d %H:%M:%S')
    with conn.cursor() as cur:
        cur.execute(
            "DELETE FROM email_verification_tokens WHERE user_id = %s AND used_at IS NULL",
            (user_id,),
        )
        cur.execute(
            "INSERT INTO email_verification_tokens (token_hash, user_id, expires_at) VALUES (%s, %s, %s)",
            (token_hash, user_id, expires_at),
        )
    return raw


def _issue_reset_token(conn, user_id: str) -> str:
    raw = secrets.token_urlsafe(32)
    token_hash = hash_token(raw)
    expires_at = (datetime.now() + timedelta(minutes=RESET_TOKEN_MINUTES)).strftime('%Y-%m-%d %H:%M:%S')
    with conn.cursor() as cur:
        cur.execute(
            "DELETE FROM password_reset_tokens WHERE user_id = %s AND used_at IS NULL",
            (user_id,),
        )
        cur.execute(
            "INSERT INTO password_reset_tokens (token_hash, user_id, expires_at) VALUES (%s, %s, %s)",
            (token_hash, user_id, expires_at),
        )
    return raw


def _send_verification_email(email: str, owner_name: str, raw_token: str):
    link = f"{app_base_url()}/verify-email?token={raw_token}"
    subject = 'Verify your UdyamSetu account email'
    text = (
        f"Hello {owner_name},\n\n"
        f"Please verify your email address for your UdyamSetu account by opening this link:\n"
        f"{link}\n\n"
        f"This link expires in {VERIFY_TOKEN_HOURS} hours and can only be used once.\n"
        f"If you did not create this account, you can safely ignore this email."
    )
    send_email(email, subject, text)


def _send_reset_email(email: str, owner_name: str, raw_token: str):
    link = f"{app_base_url()}/reset-password?token={raw_token}"
    subject = 'Reset your UdyamSetu password'
    text = (
        f"Hello {owner_name},\n\n"
        f"We received a request to reset the password for your UdyamSetu account.\n"
        f"Open this link to choose a new password:\n"
        f"{link}\n\n"
        f"This link expires in {RESET_TOKEN_MINUTES} minutes and can only be used once.\n"
        f"If you did not request this, you can safely ignore this email."
    )
    send_email(email, subject, text)


def _email_not_configured_response():
    return send_json({
        'errorCode': 'EMAIL_NOT_CONFIGURED',
        'error': 'Email service is not configured on the server. Set SMTP_HOST, SMTP_PORT, SMTP_FROM, SMTP_USER, and SMTP_PASSWORD in .env.',
    }, 503)


def _rate_limited_response(retry_after: int):
    resp = send_json({
        'errorCode': 'TOO_MANY_ATTEMPTS',
        'error': f'Too many attempts. Please wait {max(1, (retry_after + 59) // 60)} minute(s) and try again.',
        'retryAfterSeconds': retry_after,
    }, 429)
    resp.headers['Retry-After'] = str(retry_after)
    return resp


@auth_bp.route('', methods=['GET', 'POST'])
@auth_bp.route('/', methods=['GET', 'POST'])
def handle_auth():
    conn = get_db()
    action = request.args.get('action', '')
    method = request.method

    if action == 'me' and method == 'GET':
        user = get_authenticated_user(conn)
        return send_json({
            'user': format_user_payload(user) if user else None,
            'csrfToken': get_csrf_token(),
        })

    if action == 'login' and method == 'POST':
        body = read_json_input()
        email = str(body.get('email') or '').strip().lower()
        password = str(body.get('password') or '')
        remember_me = bool(body.get('rememberMe'))
        login_lang = re.sub(r'[^a-z]', '', str(body.get('lang') or 'en'))

        allowed, retry_after = check_rate_limit(conn, 'login', email=email, max_per_email_ip=5, max_per_ip=20, window_minutes=15)
        if not allowed:
            return _rate_limited_response(retry_after)

        if not email or not _EMAIL_RE.match(email) or not password:
            record_attempt(conn, 'login', email)
            return send_json({'errorCode': 'INVALID_CREDENTIALS', 'error': 'Invalid email or password.'}, 401)

        with conn.cursor() as cur:
            cur.execute('SELECT * FROM users WHERE email = %s LIMIT 1', (email,))
            user = cur.fetchone()

        if not user or not verify_password(password, user.get('password_hash', '')):
            record_attempt(conn, 'login', email)
            return send_json({'errorCode': 'INVALID_CREDENTIALS', 'error': 'Invalid email or password.'}, 401)

        if user.get('account_status') != 'active':
            return send_json({
                'errorCode': 'ACCOUNT_INACTIVE',
                'error': 'Your account is currently inactive. Please contact the administrator.',
            }, 403)

        if not bool(user.get('email_verified', 1)):
            return send_json({
                'errorCode': 'EMAIL_NOT_VERIFIED',
                'error': 'Please verify your email address before signing in. You can request a new verification link below.',
            }, 403)

        clear_attempts(conn, 'login', email)

        if not user.get('lang_customized') and login_lang and login_lang != 'en':
            with conn.cursor() as cur:
                cur.execute(
                    'UPDATE users SET preferred_lang = %s, lang_customized = 1 WHERE id = %s',
                    (login_lang, user['id']),
                )
            conn.commit()
            user['preferred_lang'] = login_lang
            user['lang_customized'] = 1

        _, csrf_token = create_user_session(conn, user['id'], remember_me)
        user.pop('password_hash', None)
        return send_json({'user': format_user_payload(user), 'csrfToken': csrf_token})

    if action == 'register' and method == 'POST':
        body = read_json_input()
        business_name = str(body.get('businessName') or '').strip()
        owner_name = str(body.get('ownerName') or '').strip()
        email = str(body.get('email') or '').strip().lower()
        phone = str(body.get('phone') or '').strip()
        category = str(body.get('category') or '').strip()
        location = str(body.get('location') or '').strip()
        password = str(body.get('password') or '')
        confirm_password = str(body.get('confirmPassword') or '')
        lang = re.sub(r'[^a-z]', '', str(body.get('lang') or 'en')) or 'en'

        if not business_name or not owner_name or not _EMAIL_RE.match(email) or not phone or not category or not location:
            return send_json({
                'errorCode': 'VALIDATION_FIELDS',
                'error': 'Complete all business and contact fields with a valid email address.',
            }, 400)
        if len(password) < MIN_PASSWORD_LENGTH:
            return send_json({
                'errorCode': 'PASSWORD_SHORT',
                'error': f'Password must be at least {MIN_PASSWORD_LENGTH} characters long.',
            }, 400)
        if password != confirm_password:
            return send_json({'errorCode': 'PASSWORD_MISMATCH', 'error': 'Password and Confirm Password do not match.'}, 400)

        # Require real SMTP email verification before creating unverified accounts.
        if not is_email_configured():
            return _email_not_configured_response()

        allowed, retry_after = check_rate_limit(conn, 'register', email=email, max_per_email_ip=5, max_per_ip=15, window_minutes=15)
        if not allowed:
            return _rate_limited_response(retry_after)
        record_attempt(conn, 'register', email)

        with conn.cursor() as cur:
            cur.execute('SELECT id FROM users WHERE email = %s LIMIT 1', (email,))
            if cur.fetchone():
                return send_json({'errorCode': 'EMAIL_EXISTS', 'error': 'An account with this email already exists.'}, 409)

        new_id = 'msme-' + secrets.token_hex(6).upper()
        short_name = business_name[:22]
        words = [w for w in owner_name.split() if w]
        initials = ((words[0][0] if words else 'M') + (words[1][0] if len(words) > 1 else (words[0][1:2] if words and len(words[0]) > 1 else 'S'))).upper()
        pw_hash = hash_password(password)
        contact = f"{email} | {phone}"

        try:
            with transaction(conn):
                with conn.cursor() as cur:
                    cur.execute(
                        "INSERT INTO users (id, name, email, password_hash, role_id, org_id, organization_name, short_name, "
                        "category, location, phone, initials, avatar_class, cluster_id, assigned_warehouse_id, "
                        "account_status, email_verified, email_verified_at, preferred_lang, lang_customized) "
                        "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 0, NULL, %s, %s)",
                        (
                            new_id, owner_name, email, pw_hash, 'msme', new_id, business_name, short_name,
                            category, location, phone, initials, 'avatar-blue', 'CL-TG-01', None,
                            'active', lang, 1 if lang != 'en' else 0,
                        ),
                    )
                    cur.execute(
                        "INSERT INTO msmes (id, owner_user_id, cluster_id, business_name, short_name, category, location, contact, "
                        "participating_status, in_primary_cluster, sharing_mode, selected_item_ids_json, hide_qty, visibility) "
                        "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 1, %s, %s, 0, %s)",
                        (new_id, new_id, 'CL-TG-01', business_name, short_name, category, location, contact, 'Active Member', 'all', '[]', 'all'),
                    )
                raw_token = _issue_verification_token(conn, new_id)
                add_activity_log(conn, 'CL-TG-01', new_id, business_name, 'Registered new MSME account (pending email verification)', new_id.upper())
                _send_verification_email(email, owner_name, raw_token)
        except EmailNotConfiguredError:
            return _email_not_configured_response()
        except Exception:
            logger.exception('Failed to send verification email during registration')
            return send_json({
                'errorCode': 'EMAIL_SEND_FAILED',
                'error': 'Unable to send the verification email. Please check the server SMTP settings and try again.',
            }, 502)

        return send_json({
            'ok': True,
            'verificationRequired': True,
            'email': email,
        }, 201)

    if action == 'verify_email' and method == 'POST':
        body = read_json_input()
        raw_token = str(body.get('token') or '').strip()
        if not raw_token:
            return send_json({'errorCode': 'INVALID_OR_EXPIRED_TOKEN', 'error': 'This verification link is invalid or has expired.'}, 400)

        token_hash = hash_token(raw_token)
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT token_hash, user_id, expires_at, used_at FROM email_verification_tokens "
                    "WHERE token_hash = %s FOR UPDATE",
                    (token_hash,),
                )
                tok = cur.fetchone()
                if not tok or tok.get('used_at') is not None or is_datetime_expired(tok.get('expires_at')):
                    return send_json({
                        'errorCode': 'INVALID_OR_EXPIRED_TOKEN',
                        'error': 'This verification link is invalid or has expired.',
                    }, 400)
                now_str = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                cur.execute('UPDATE email_verification_tokens SET used_at = %s WHERE token_hash = %s', (now_str, token_hash))
                cur.execute(
                    'UPDATE users SET email_verified = 1, email_verified_at = %s WHERE id = %s',
                    (now_str, tok['user_id']),
                )
                cur.execute('SELECT organization_name, cluster_id FROM users WHERE id = %s', (tok['user_id'],))
                u = cur.fetchone()
            if u:
                add_activity_log(conn, u.get('cluster_id'), tok['user_id'], u['organization_name'], 'Verified account email address', tok['user_id'].upper())
        return send_json({'ok': True})

    if action == 'resend_verification' and method == 'POST':
        if not is_email_configured():
            return _email_not_configured_response()
        body = read_json_input()
        email = str(body.get('email') or '').strip().lower()
        if not email or not _EMAIL_RE.match(email):
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Enter a valid email address.'}, 400)

        allowed, retry_after = check_rate_limit(conn, 'resend_verification', email=email, max_per_email_ip=3, max_per_ip=10, window_minutes=15)
        if not allowed:
            return _rate_limited_response(retry_after)
        record_attempt(conn, 'resend_verification', email)

        with conn.cursor() as cur:
            cur.execute('SELECT id, name, email, email_verified, account_status FROM users WHERE email = %s LIMIT 1', (email,))
            user = cur.fetchone()

        if user and user.get('account_status') == 'active' and not bool(user.get('email_verified', 1)):
            try:
                with transaction(conn):
                    raw_token = _issue_verification_token(conn, user['id'])
                    _send_verification_email(user['email'], user['name'], raw_token)
            except EmailNotConfiguredError:
                return _email_not_configured_response()
            except Exception:
                logger.exception('Failed to resend verification email')
                return send_json({
                    'errorCode': 'EMAIL_SEND_FAILED',
                    'error': 'Unable to send email right now. Please try again later.',
                }, 502)

        return send_json({'ok': True})

    if action == 'forgot_password' and method == 'POST':
        if not is_email_configured():
            return _email_not_configured_response()
        body = read_json_input()
        email = str(body.get('email') or '').strip().lower()
        if not email or not _EMAIL_RE.match(email):
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Enter a valid email address.'}, 400)

        allowed, retry_after = check_rate_limit(conn, 'forgot_password', email=email, max_per_email_ip=3, max_per_ip=10, window_minutes=15)
        if not allowed:
            return _rate_limited_response(retry_after)
        record_attempt(conn, 'forgot_password', email)

        with conn.cursor() as cur:
            cur.execute('SELECT id, name, email, account_status FROM users WHERE email = %s LIMIT 1', (email,))
            user = cur.fetchone()

        # Always return the same response whether or not the account exists.
        if user and user.get('account_status') == 'active':
            try:
                with transaction(conn):
                    raw_token = _issue_reset_token(conn, user['id'])
                    _send_reset_email(user['email'], user['name'], raw_token)
            except EmailNotConfiguredError:
                return _email_not_configured_response()
            except Exception:
                logger.exception('Failed to send password reset email')
                return send_json({
                    'errorCode': 'EMAIL_SEND_FAILED',
                    'error': 'Unable to send email right now. Please try again later.',
                }, 502)

        return send_json({'ok': True})

    if action == 'reset_password' and method == 'POST':
        body = read_json_input()
        raw_token = str(body.get('token') or '').strip()
        new_password = str(body.get('newPassword') or '')
        confirm_password = str(body.get('confirmPassword') or '')

        if not raw_token:
            return send_json({'errorCode': 'INVALID_OR_EXPIRED_TOKEN', 'error': 'This password reset link is invalid or has expired.'}, 400)
        if len(new_password) < MIN_PASSWORD_LENGTH:
            return send_json({
                'errorCode': 'PASSWORD_SHORT',
                'error': f'Password must be at least {MIN_PASSWORD_LENGTH} characters long.',
            }, 400)
        if new_password != confirm_password:
            return send_json({'errorCode': 'PASSWORD_MISMATCH', 'error': 'Password and Confirm Password do not match.'}, 400)

        token_hash = hash_token(raw_token)
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT token_hash, user_id, expires_at, used_at FROM password_reset_tokens "
                    "WHERE token_hash = %s FOR UPDATE",
                    (token_hash,),
                )
                tok = cur.fetchone()
                if not tok or tok.get('used_at') is not None or is_datetime_expired(tok.get('expires_at')):
                    return send_json({
                        'errorCode': 'INVALID_OR_EXPIRED_TOKEN',
                        'error': 'This password reset link is invalid or has expired.',
                    }, 400)

                now_str = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                cur.execute('UPDATE password_reset_tokens SET used_at = %s WHERE token_hash = %s', (now_str, token_hash))
                cur.execute('DELETE FROM password_reset_tokens WHERE user_id = %s AND used_at IS NULL', (tok['user_id'],))
                cur.execute(
                    'UPDATE users SET password_hash = %s, email_verified = 1, '
                    'email_verified_at = COALESCE(email_verified_at, %s) WHERE id = %s',
                    (hash_password(new_password), now_str, tok['user_id']),
                )
                cur.execute('DELETE FROM sessions WHERE user_id = %s', (tok['user_id'],))
                cur.execute('SELECT organization_name, cluster_id FROM users WHERE id = %s', (tok['user_id'],))
                u = cur.fetchone()
            if u:
                add_activity_log(conn, u.get('cluster_id'), tok['user_id'], u['organization_name'], 'Reset account password via email link', tok['user_id'].upper())
        return send_json({'ok': True})

    if action == 'change_password' and method == 'POST':
        return _handle_change_password()

    if action == 'logout' and method == 'POST':
        csrf_token = destroy_current_session(conn)
        return send_json({'ok': True, 'csrfToken': csrf_token})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported auth action.'}, 400)


@require_auth()
def _handle_change_password():
    conn = get_db()
    user = g.current_user
    body = read_json_input()
    current_password = str(body.get('currentPassword') or '')
    new_password = str(body.get('newPassword') or '')
    confirm_password = str(body.get('confirmPassword') or '')

    if not current_password or not new_password:
        return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Complete all password fields.'}, 400)
    if len(new_password) < MIN_PASSWORD_LENGTH:
        return send_json({
            'errorCode': 'PASSWORD_SHORT',
            'error': f'Password must be at least {MIN_PASSWORD_LENGTH} characters long.',
        }, 400)
    if new_password != confirm_password:
        return send_json({'errorCode': 'PASSWORD_MISMATCH', 'error': 'Password and Confirm Password do not match.'}, 400)

    with conn.cursor() as cur:
        cur.execute('SELECT password_hash FROM users WHERE id = %s LIMIT 1', (user['id'],))
        row = cur.fetchone()
    if not row or not verify_password(current_password, row.get('password_hash', '')):
        return send_json({'errorCode': 'CURRENT_PASSWORD_WRONG', 'error': 'Current password is incorrect.'}, 401)
    if current_password == new_password:
        return send_json({'errorCode': 'PASSWORD_SAME', 'error': 'New password must be different from your current password.'}, 400)

    remember_me = bool(session.permanent)
    with transaction(conn):
        with conn.cursor() as cur:
            cur.execute('UPDATE users SET password_hash = %s WHERE id = %s', (hash_password(new_password), user['id']))
            cur.execute('DELETE FROM sessions WHERE user_id = %s', (user['id'],))
            cur.execute('DELETE FROM password_reset_tokens WHERE user_id = %s AND used_at IS NULL', (user['id'],))
        add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], 'Changed account password', user['id'].upper())

    _, csrf_token = create_user_session(conn, user['id'], remember_me)
    return send_json({'ok': True, 'csrfToken': csrf_token})
