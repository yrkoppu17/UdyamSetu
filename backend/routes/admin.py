import re
import secrets
from flask import Blueprint, g, request
from backend.services.seed_service import seed_database
from backend.utils.db import get_db, transaction
from backend.utils.helpers import add_activity_log, read_json_input, send_json
from backend.utils.security import MIN_PASSWORD_LENGTH, create_user_session, hash_password, require_auth

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')
_EMAIL_RE = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')
_VALID_ROLES = ('admin', 'msme', 'cluster_manager', 'logistics', 'warehouse_manager')
_VALID_CLUSTER_MSME_STATUSES = ('Active Member', 'Paused')


@admin_bp.route('', methods=['POST', 'PATCH'])
@admin_bp.route('/', methods=['POST', 'PATCH'])
@require_auth(['admin', 'cluster_manager'])
def handle_admin():
    conn = get_db()
    user = g.current_user
    role = user['role_id']
    action = request.args.get('action', '')
    body = read_json_input()

    if action == 'toggle_status':
        if role != 'admin':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only Admin can change user account status.'}, 403)
        target_id = str(body.get('userId') or '')
        if target_id == user['id']:
            return send_json({'errorCode': 'CANNOT_DEACTIVATE_SELF', 'error': 'You cannot deactivate your own active Admin account.'}, 400)

        with conn.cursor() as cur:
            cur.execute('SELECT * FROM users WHERE id = %s LIMIT 1', (target_id,))
            target = cur.fetchone()
        if not target:
            return send_json({'errorCode': 'NOT_FOUND', 'error': 'User not found.'}, 404)

        next_status = 'inactive' if target['account_status'] == 'active' else 'active'
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('UPDATE users SET account_status = %s WHERE id = %s', (next_status, target_id))
                if next_status == 'inactive':
                    cur.execute('DELETE FROM sessions WHERE user_id = %s', (target_id,))
            add_activity_log(conn, target.get('cluster_id'), user['id'], user['organization_name'], f"Set account {target['email']} status to {next_status}", target_id.upper())
        return send_json({'ok': True, 'accountStatus': next_status})

    if action == 'create_user':
        name = str(body.get('name') or '').strip()
        email = str(body.get('email') or '').strip().lower()
        password = str(body.get('password') or '')
        new_role = str(body.get('role') or 'msme').strip()
        org_name = str(body.get('organizationName') or '').strip()
        category = str(body.get('category') or 'Manufacturing').strip() or 'Manufacturing'
        location = str(body.get('location') or 'Hyderabad').strip() or 'Hyderabad'
        phone = str(body.get('phone') or '').strip()
        cluster_id = user.get('cluster_id') if role == 'cluster_manager' else (str(body.get('clusterId') or '').strip() or 'CL-TG-01')
        assigned_wh = str(body.get('assignedWarehouseId') or '').strip() or None

        if role == 'cluster_manager' and new_role != 'msme':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Cluster Manager can only onboard MSME accounts within their assigned cluster.'}, 403)
        if new_role not in _VALID_ROLES:
            return send_json({'errorCode': 'INVALID_ROLE', 'error': 'Invalid user role specified.'}, 400)
        if not name or not _EMAIL_RE.match(email) or len(password) < MIN_PASSWORD_LENGTH or not org_name:
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': f'Provide valid name, email, organization, and password (min {MIN_PASSWORD_LENGTH} chars).'}, 400)

        with conn.cursor() as cur:
            cur.execute('SELECT id FROM users WHERE email = %s', (email,))
            if cur.fetchone():
                return send_json({'errorCode': 'EMAIL_EXISTS', 'error': 'Email address already exists.'}, 409)
            if new_role != 'admin' and cluster_id:
                cur.execute('SELECT id FROM clusters WHERE id = %s LIMIT 1', (cluster_id,))
                if not cur.fetchone():
                    return send_json({'errorCode': 'INVALID_CLUSTER', 'error': 'Selected cluster does not exist.'}, 400)
            if assigned_wh:
                cur.execute('SELECT id FROM warehouses WHERE id = %s LIMIT 1', (assigned_wh,))
                if not cur.fetchone():
                    return send_json({'errorCode': 'INVALID_WAREHOUSE', 'error': 'Assigned warehouse does not exist.'}, 400)

        prefix = {
            'admin': 'admin-',
            'msme': 'msme-',
            'cluster_manager': 'coord-',
            'logistics': 'logistics-',
            'warehouse_manager': 'wh-',
        }[new_role]
        new_id = prefix + secrets.token_hex(6).upper()
        org_id = assigned_wh if (new_role == 'warehouse_manager' and assigned_wh) else new_id
        short_name = org_name[:22]
        words = [w for w in name.split() if w]
        initials = ((words[0][0] if words else 'U') + (words[1][0] if len(words) > 1 else (words[0][1:2] if words and len(words[0]) > 1 else 'S'))).upper()
        pw_hash = hash_password(password)
        contact = f"{email} | {phone}" if phone else email

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO users (id, name, email, password_hash, role_id, org_id, organization_name, short_name, "
                    "category, location, phone, initials, avatar_class, cluster_id, assigned_warehouse_id, "
                    "account_status, email_verified, email_verified_at, preferred_lang, lang_customized) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'active', 1, NOW(), 'en', 0)",
                    (
                        new_id, name, email, pw_hash, new_role, org_id, org_name, short_name, category,
                        location, phone, initials, 'avatar-blue', None if new_role == 'admin' else cluster_id, assigned_wh,
                    ),
                )
                if new_role == 'msme':
                    cur.execute(
                        "INSERT INTO msmes (id, owner_user_id, cluster_id, business_name, short_name, category, location, contact, "
                        "participating_status, in_primary_cluster, sharing_mode, selected_item_ids_json, hide_qty, visibility) "
                        "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'Active Member', %s, 'all', '[]', 0, 'all')",
                        (new_id, new_id, cluster_id, org_name, short_name, category, location, contact, 1 if cluster_id == 'CL-TG-01' else 0),
                    )
                elif new_role == 'logistics':
                    cur.execute(
                        "INSERT INTO logistics_partners (id, user_id, cluster_id, company_name, short_name, location, contact, verified_status) "
                        "VALUES (%s, %s, %s, %s, %s, %s, %s, 'Verified Carrier')",
                        (new_id, new_id, cluster_id, org_name, short_name, location, contact),
                    )
                elif new_role == 'warehouse_manager' and assigned_wh:
                    cur.execute('UPDATE warehouses SET manager_user_id = %s WHERE id = %s', (new_id, assigned_wh))
            add_activity_log(conn, cluster_id, user['id'], user['organization_name'], f"Created {new_role} account for {name} ({org_name})", new_id.upper())
        return send_json({'ok': True, 'id': new_id}, 201)

    if action == 'cluster_msme_status':
        msme_id = str(body.get('msmeId') or '')
        status = str(body.get('status') or 'Active Member').strip()
        if status not in _VALID_CLUSTER_MSME_STATUSES:
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Invalid MSME participation status.'}, 400)
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM msmes WHERE id = %s', (msme_id,))
            m = cur.fetchone()
        if not m:
            return send_json({'errorCode': 'NOT_FOUND', 'error': 'MSME not found.'}, 404)
        if role == 'cluster_manager' and m['cluster_id'] != user.get('cluster_id'):
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'MSME is outside your assigned cluster.'}, 403)
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('UPDATE msmes SET participating_status = %s WHERE id = %s', (status, msme_id))
            add_activity_log(conn, m['cluster_id'], user['id'], user['organization_name'], f"Updated {m['short_name']} status to {status}", msme_id.upper())
        return send_json({'ok': True})

    if action == 'reset_seed':
        if role != 'admin':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only Admin can reset platform baseline data.'}, 403)
        seed_database(conn)
        _, csrf_token = create_user_session(conn, 'admin-1', True)
        return send_json({'ok': True, 'csrfToken': csrf_token})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported admin action.'}, 400)
