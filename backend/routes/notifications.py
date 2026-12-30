from flask import Blueprint, g, request
from backend.utils.db import get_db
from backend.utils.helpers import read_json_input, send_json
from backend.utils.security import require_auth

notifications_bp = Blueprint('notifications', __name__, url_prefix='/api/notifications')


@notifications_bp.route('', methods=['PATCH', 'POST'])
@notifications_bp.route('/', methods=['PATCH', 'POST'])
@require_auth()
def handle_notifications():
    conn = get_db()
    user = g.current_user
    action = request.args.get('action', '')
    body = read_json_input()

    if action == 'read':
        notif_id = str(body.get('id') or '')
        with conn.cursor() as cur:
            cur.execute('UPDATE notifications SET is_read = 1 WHERE id = %s AND to_user_id = %s', (notif_id, user['id']))
        conn.commit()
        return send_json({'ok': True})

    if action == 'read_all':
        with conn.cursor() as cur:
            cur.execute('UPDATE notifications SET is_read = 1 WHERE to_user_id = %s', (user['id'],))
        conn.commit()
        return send_json({'ok': True})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported notifications action.'}, 400)
