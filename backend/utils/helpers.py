import hashlib
import json
import re
import secrets
from datetime import datetime
from flask import jsonify, request

ALLOWED_SEQ_TABLES = {
    'inventory',
    'stock_requests',
    'warehouses',
    'warehouse_requests',
    'transport_offers',
    'deliveries',
    'procurement_requirements',
    'procurement_groups',
}


def send_json(data: dict, status: int = 200):
    resp = jsonify(data)
    resp.status_code = status
    resp.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate'
    return resp


def read_json_input() -> dict:
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def now_stamp() -> str:
    return datetime.now().strftime('%Y-%m-%d %H:%M')


def next_prefixed_id(conn, table: str, prefix: str, default_start: int) -> str:
    """Atomically allocate the next prefixed ID using a per-sequence advisory lock + id_sequences."""
    if table not in ALLOWED_SEQ_TABLES:
        raise ValueError(f'Disallowed sequence table: {table}')
    seq_key = f'{table}:{prefix}'[:64]

    with conn.cursor() as cur:
        cur.execute('SELECT DATABASE() AS db_name')
        db_row = cur.fetchone()
        db_name = (db_row or {}).get('db_name') or ''
        lock_name = 'us_id_' + hashlib.sha256(f'{db_name}:{seq_key}'.encode('utf-8')).hexdigest()[:32]

        cur.execute('SELECT GET_LOCK(%s, 10) AS acquired', (lock_name,))
        lock_row = cur.fetchone()
        if not lock_row or int(lock_row['acquired'] or 0) != 1:
            raise RuntimeError(f'Timed out acquiring ID lock for {seq_key}')
        try:
            # FOR UPDATE avoids stale REPEATABLE READ snapshots; GET_LOCK prevents gap-lock deadlocks.
            cur.execute('SELECT last_val FROM id_sequences WHERE seq_key = %s FOR UPDATE', (seq_key,))
            row = cur.fetchone()
            if row is None:
                cur.execute(f"SELECT id FROM `{table}` WHERE id LIKE %s", (f'{prefix}%',))
                max_num = default_start
                for r in cur.fetchall():
                    m = re.search(r'(\d+)$', str(r.get('id', '')))
                    if m:
                        n = int(m.group(1))
                        if n > max_num:
                            max_num = n
                next_val = max_num + 1
                cur.execute(
                    'INSERT INTO id_sequences (seq_key, last_val) VALUES (%s, %s)',
                    (seq_key, next_val),
                )
            else:
                next_val = max(int(row['last_val']), default_start) + 1
                cur.execute(
                    'UPDATE id_sequences SET last_val = %s WHERE seq_key = %s',
                    (next_val, seq_key),
                )
        finally:
            cur.execute('SELECT RELEASE_LOCK(%s)', (lock_name,))

    return f'{prefix}{next_val}'


def role_display_label(role: str) -> str:
    return {
        'admin': 'Admin',
        'msme': 'MSME Owner',
        'cluster_manager': 'Cluster Manager',
        'logistics': 'Logistics Partner',
        'warehouse_manager': 'Warehouse Manager',
    }.get(role, role.capitalize())


def format_user_payload(u: dict) -> dict:
    phone = u.get('phone') or ''
    email = u.get('email') or ''
    return {
        'id': u['id'],
        'role': u['role_id'],
        'roleLabel': role_display_label(u['role_id']),
        'businessId': u['org_id'],
        'orgId': u['org_id'],
        'businessName': u['organization_name'],
        'shortName': u['short_name'],
        'ownerName': u['name'],
        'email': email,
        'initials': u['initials'],
        'avatarClass': u.get('avatar_class') or '',
        'category': u.get('category') or '',
        'location': u.get('location') or '',
        'phone': phone,
        'contact': f"{email} | {phone}" if phone else email,
        'clusterId': u.get('cluster_id'),
        'assignedWarehouseId': u.get('assigned_warehouse_id'),
        'accountStatus': u.get('account_status', 'active'),
        'emailVerified': bool(u.get('email_verified', 1)),
        'preferredLang': u.get('preferred_lang') or 'en',
        'langCustomized': bool(u.get('lang_customized')),
    }


def add_activity_log(conn, cluster_id, actor_user_id, actor: str, action: str, reference: str):
    act_id = 'ACT-' + secrets.token_hex(6).upper()
    with conn.cursor() as cur:
        cur.execute(
            "INSERT INTO activities (id, cluster_id, actor_user_id, actor, action, reference, `timestamp`) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s)",
            (act_id, cluster_id, actor_user_id, actor, action, reference, now_stamp()),
        )


def push_user_notification(conn, to_user_id, notif_type: str, text: str, link_screen: str, link_id: str = ''):
    if not to_user_id:
        return
    notif_id = 'N-' + secrets.token_hex(6).upper()
    with conn.cursor() as cur:
        cur.execute(
            "INSERT INTO notifications (id, to_user_id, `type`, `text`, `timestamp`, is_read, link_screen, link_id) "
            "VALUES (%s, %s, %s, %s, %s, 0, %s, %s)",
            (notif_id, to_user_id, notif_type, text, now_stamp(), link_screen, link_id),
        )


def safe_json_loads(raw, default=None):
    if default is None:
        default = []
    if not raw:
        return default
    try:
        parsed = json.loads(raw)
        return parsed if parsed is not None else default
    except (TypeError, ValueError):
        return default
