import json
import re
from flask import Blueprint, g, request
from backend.utils.db import get_db, transaction
from backend.utils.helpers import add_activity_log, read_json_input, send_json
from backend.utils.security import require_auth

users_bp = Blueprint('users', __name__, url_prefix='/api/users')
SUPPORTED_LANGUAGES = {'en', 'hi', 'te', 'ta', 'kn', 'ml', 'bn', 'mr', 'gu', 'pa', 'or', 'as', 'ur'}
_ALLOWED_PROFILE_STATUS = {
    'msme': ('Active Member', 'Paused'),
    'logistics': ('Verified Carrier', 'Paused'),
    'cluster_manager': ('Cluster Facilitator', 'Paused'),
    'warehouse_manager': ('Active Member', 'Paused'),
    'admin': ('Active Member', 'Paused'),
}


@users_bp.route('', methods=['GET', 'POST', 'PATCH'])
@users_bp.route('/', methods=['GET', 'POST', 'PATCH'])
@require_auth()
def handle_users():
    conn = get_db()
    user = g.current_user
    action = request.args.get('action', '')
    body = read_json_input()

    if action == 'language':
        lang = re.sub(r'[^a-z]', '', str(body.get('lang') or 'en'))
        if lang not in SUPPORTED_LANGUAGES:
            return send_json({'errorCode': 'INVALID_LANGUAGE', 'error': 'Unsupported language code.'}, 400)
        with conn.cursor() as cur:
            cur.execute('UPDATE users SET preferred_lang = %s, lang_customized = 1 WHERE id = %s', (lang, user['id']))
        conn.commit()
        return send_json({'ok': True, 'preferredLang': lang})

    if action == 'profile':
        business_name = str(body.get('businessName') or '').strip()
        category = str(body.get('category') or '').strip()
        location = str(body.get('location') or '').strip()
        contact = str(body.get('contact') or '').strip()
        status = str(body.get('participatingStatus') or 'Active Member').strip()

        if not business_name or not category or not location or not contact:
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'All business profile fields are required.'}, 400)

        allowed_statuses = _ALLOWED_PROFILE_STATUS.get(user['role_id'], ('Active Member', 'Paused'))
        if status not in allowed_statuses:
            status = allowed_statuses[0]

        short_name = business_name[:22]
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    'UPDATE users SET organization_name = %s, short_name = %s, category = %s, location = %s WHERE id = %s',
                    (business_name, short_name, category, location, user['id']),
                )
                if user['role_id'] == 'msme':
                    cur.execute(
                        'UPDATE msmes SET business_name = %s, short_name = %s, category = %s, location = %s, contact = %s, participating_status = %s WHERE id = %s',
                        (business_name, short_name, category, location, contact, status, user['org_id']),
                    )
                elif user['role_id'] == 'logistics':
                    cur.execute(
                        'UPDATE logistics_partners SET company_name = %s, short_name = %s, location = %s, contact = %s, verified_status = %s WHERE id = %s',
                        (business_name, short_name, location, contact, status, user['org_id']),
                    )
            add_activity_log(conn, user.get('cluster_id'), user['id'], business_name, 'Updated business profile details', user['id'].upper())
        return send_json({'ok': True})

    if action == 'privacy':
        if user['role_id'] != 'msme':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only MSME Owners have inventory sharing privacy preferences.'}, 403)
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM msmes WHERE id = %s', (user['org_id'],))
            m = cur.fetchone()
        if not m:
            return send_json({'errorCode': 'NOT_FOUND', 'error': 'MSME record not found.'}, 404)

        mode = body.get('mode') if body.get('mode') in ('all', 'selected') else m['sharing_mode']
        visibility = body.get('visibility') if body.get('visibility') in ('all', 'cluster') else m['visibility']
        hide_qty = (1 if body.get('hideQty') else 0) if 'hideQty' in body else int(m['hide_qty'])
        if 'selectedItemIds' in body and isinstance(body.get('selectedItemIds'), list):
            selected = json.dumps(list(body['selectedItemIds']))
        else:
            selected = m['selected_item_ids_json']

        with conn.cursor() as cur:
            cur.execute(
                'UPDATE msmes SET sharing_mode = %s, visibility = %s, hide_qty = %s, selected_item_ids_json = %s WHERE id = %s',
                (mode, visibility, hide_qty, selected, user['org_id']),
            )
        add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], 'Updated Shared Inventory visibility preferences', user['org_id'].upper())
        conn.commit()
        return send_json({'ok': True})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported user action.'}, 400)
