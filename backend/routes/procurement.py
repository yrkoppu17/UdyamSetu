import json
import re
from flask import Blueprint, g, request
from backend.utils.db import get_db, transaction
from backend.utils.helpers import add_activity_log, next_prefixed_id, read_json_input, safe_json_loads, send_json
from backend.utils.security import require_auth

procurement_bp = Blueprint('procurement', __name__, url_prefix='/api/procurement')


def _safe_int(val, default=0):
    try:
        return int(val)
    except (TypeError, ValueError):
        return default


def _normalize_material(name: str) -> str:
    no_parens = re.sub(r'\([^)]*\)', '', str(name or ''))
    cleaned = re.sub(r'[^a-zA-Z0-9\s]', ' ', no_parens).strip().lower()
    words = [w for w in cleaned.split() if w]
    return ' '.join(words[:2])


@procurement_bp.route('', methods=['POST'])
@procurement_bp.route('/', methods=['POST'])
@require_auth(['msme'])
def handle_procurement():
    conn = get_db()
    user = g.current_user
    org_id = user['org_id']
    action = request.args.get('action', '')
    body = read_json_input()

    if action == 'create':
        material = str(body.get('material') or '').strip()
        qty = _safe_int(body.get('qty'), 0)
        unit = str(body.get('unit') or 'kg').strip() or 'kg'
        expected_date = str(body.get('expectedDate') or '').strip()
        if not material or qty <= 0 or not expected_date:
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Material name, positive quantity, and expected date are required.'}, 400)

        with transaction(conn):
            pr_id = next_prefixed_id(conn, 'procurement_requirements', 'PR-', 500)
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO procurement_requirements (id, material, qty, unit, msme_id, expected_date, status, group_id) "
                    "VALUES (%s, %s, %s, %s, %s, %s, 'Open', NULL)",
                    (pr_id, material, qty, unit, org_id, expected_date),
                )
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Published procurement requirement for {qty} {unit} {material}", pr_id)
        return send_json({'ok': True, 'id': pr_id}, 201)

    if action == 'join_group':
        group_key = str(body.get('groupKey') or '').strip()
        if not group_key:
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Missing group key.'}, 400)

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM procurement_requirements')
                all_reqs = cur.fetchall()
                matching = [r for r in all_reqs if _normalize_material(r['material']) == group_key]
                if not matching:
                    return send_json({'errorCode': 'NOT_FOUND', 'error': 'No matching procurement requirements found.'}, 404)

                cur.execute('SELECT * FROM procurement_groups WHERE material_key = %s LIMIT 1 FOR UPDATE', (group_key,))
                group = cur.fetchone()

                if not group:
                    g_id = next_prefixed_id(conn, 'procurement_groups', 'PG-', 600)
                    display_mat = matching[0]['material'].split('(')[0].strip()
                    member_ids = []
                    req_ids = []
                else:
                    g_id = group['id']
                    display_mat = group['display_material']
                    member_ids = safe_json_loads(group.get('member_ids_json'), [])
                    req_ids = safe_json_loads(group.get('requirement_ids_json'), [])

                for r in matching:
                    if r['id'] not in req_ids:
                        req_ids.append(r['id'])
                    if r['msme_id'] not in member_ids:
                        member_ids.append(r['msme_id'])
                    cur.execute("UPDATE procurement_requirements SET status = 'Group Formed', group_id = %s WHERE id = %s", (g_id, r['id']))
                if org_id not in member_ids:
                    member_ids.append(org_id)

                if not group:
                    cur.execute(
                        "INSERT INTO procurement_groups (id, material_key, display_material, member_ids_json, requirement_ids_json) "
                        "VALUES (%s, %s, %s, %s, %s)",
                        (g_id, group_key, display_mat, json.dumps(member_ids), json.dumps(req_ids)),
                    )
                else:
                    cur.execute(
                        "UPDATE procurement_groups SET member_ids_json = %s, requirement_ids_json = %s WHERE id = %s",
                        (json.dumps(member_ids), json.dumps(req_ids), g_id),
                    )
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Joined voluntary procurement group for {display_mat}", g_id)
        return send_json({'ok': True, 'groupId': g_id})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported procurement action.'}, 400)
