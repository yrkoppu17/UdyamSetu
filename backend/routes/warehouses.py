from flask import Blueprint, g, request
from backend.utils.db import get_db, transaction
from backend.utils.helpers import add_activity_log, next_prefixed_id, now_stamp, push_user_notification, read_json_input, send_json
from backend.utils.security import require_auth

warehouses_bp = Blueprint('warehouses', __name__, url_prefix='/api/warehouses')


def _safe_int(val, default=0):
    try:
        return int(val)
    except (TypeError, ValueError):
        return default


@warehouses_bp.route('', methods=['POST', 'PATCH'])
@warehouses_bp.route('/', methods=['POST', 'PATCH'])
@require_auth()
def handle_warehouses():
    conn = get_db()
    user = g.current_user
    role = user['role_id']
    org_id = user['org_id']
    method = request.method
    action = request.args.get('action', '')
    body = read_json_input()

    if action == 'create' and method == 'POST':
        if role not in ('msme', 'warehouse_manager', 'admin'):
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Not authorized to list warehouse space.'}, 403)
        name = str(body.get('name') or '').strip()
        location = str(body.get('location') or '').strip()
        total_cap = _safe_int(body.get('totalCapacity'), 0)
        unit = str(body.get('unit') or 'sq ft').strip() or 'sq ft'
        storage_type = str(body.get('storageType') or 'Dry').strip() or 'Dry'
        from_date = str(body.get('availableFrom') or '').strip()
        to_date = str(body.get('availableTo') or '').strip()
        price = str(body.get('price') or '').strip() or 'Contact for price'

        if not name or not location or total_cap <= 0 or not from_date or not to_date or to_date < from_date:
            return send_json({'errorCode': 'INVALID_WAREHOUSE_FIELDS', 'error': 'Provide valid warehouse name, location, capacity, and dates.'}, 400)

        owner_msme_id = org_id if role == 'msme' else None
        manager_user_id = user['id'] if role == 'warehouse_manager' else None
        cluster_id = user.get('cluster_id') or 'CL-TG-01'

        with transaction(conn):
            wh_id = next_prefixed_id(conn, 'warehouses', 'WH-', 200)
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO warehouses (id, name, owner_msme_id, manager_user_id, cluster_id, location, total_capacity, "
                    "available_capacity, unit, storage_type, available_from, available_to, price, status) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'Available')",
                    (wh_id, name, owner_msme_id, manager_user_id, cluster_id, location, total_cap, total_cap, unit, storage_type, from_date, to_date, price),
                )
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f'Listed warehouse space "{name}" ({total_cap} {unit})', wh_id)
        return send_json({'ok': True, 'id': wh_id}, 201)

    if action == 'update' and method == 'PATCH':
        if role not in ('warehouse_manager', 'msme', 'admin'):
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Not authorized to update warehouse.'}, 403)
        wh_id = str(body.get('id') or '')
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM warehouses WHERE id = %s LIMIT 1', (wh_id,))
            wh = cur.fetchone()
        if not wh:
            return send_json({'errorCode': 'NOT_FOUND', 'error': 'Warehouse not found.'}, 404)

        if role == 'warehouse_manager' and wh['manager_user_id'] != user['id'] and wh['id'] != user.get('assigned_warehouse_id'):
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'You can only manage your assigned warehouse.'}, 403)
        if role == 'msme' and wh['owner_msme_id'] != org_id:
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'You can only manage warehouses you listed.'}, 403)

        total_cap = _safe_int(body['totalCapacity'], int(wh['total_capacity'])) if 'totalCapacity' in body else int(wh['total_capacity'])
        avail_cap = _safe_int(body['availableCapacity'], int(wh['available_capacity'])) if 'availableCapacity' in body else int(wh['available_capacity'])
        status = str(body.get('status') or wh['status'])
        price = str(body.get('price') if body.get('price') is not None else wh['price']).strip()
        from_date = str(body.get('availableFrom') if body.get('availableFrom') is not None else wh['available_from']).strip()
        to_date = str(body.get('availableTo') if body.get('availableTo') is not None else wh['available_to']).strip()

        if total_cap <= 0 or avail_cap < 0 or avail_cap > total_cap:
            return send_json({'errorCode': 'INVALID_CAPACITY', 'error': 'Available capacity must be between 0 and total capacity.'}, 400)
        if status not in ('Available', 'Full', 'Maintenance'):
            status = 'Available' if avail_cap > 0 else 'Full'
        if avail_cap == 0 and status == 'Available':
            status = 'Full'

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    'UPDATE warehouses SET total_capacity = %s, available_capacity = %s, status = %s, price = %s, available_from = %s, available_to = %s WHERE id = %s',
                    (total_cap, avail_cap, status, price, from_date, to_date, wh_id),
                )
            add_activity_log(conn, wh['cluster_id'], user['id'], user['organization_name'], f"Updated capacity/availability for {wh['name']} ({avail_cap}/{total_cap} {wh['unit']}, {status})", wh_id)
        return send_json({'ok': True})

    if action == 'request' and method == 'POST':
        if role != 'msme':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only MSMEs can request warehouse space.'}, 403)
        space_id = str(body.get('spaceId') or '')
        needed = _safe_int(body.get('neededCapacity'), 0)
        from_date = str(body.get('fromDate') or '').strip()
        to_date = str(body.get('toDate') or '').strip()
        notes = str(body.get('notes') or '').strip()

        with conn.cursor() as cur:
            cur.execute('SELECT * FROM warehouses WHERE id = %s LIMIT 1', (space_id,))
            space = cur.fetchone()
        if not space:
            return send_json({'errorCode': 'NOT_FOUND', 'error': 'Warehouse not found.'}, 404)
        if space['owner_msme_id'] == org_id:
            return send_json({'errorCode': 'OWN_WAREHOUSE', 'error': 'Cannot request your own warehouse space.'}, 400)
        if space['status'] != 'Available' or needed <= 0 or needed > int(space['available_capacity']):
            return send_json({'errorCode': 'INVALID_CAPACITY', 'error': f"Requested capacity must be between 1 and {space['available_capacity']} {space['unit']}."}, 400)
        if not from_date or not to_date or to_date < from_date:
            return send_json({'errorCode': 'INVALID_DATES', 'error': 'Provide a valid storage date range.'}, 400)

        with transaction(conn):
            wr_id = next_prefixed_id(conn, 'warehouse_requests', 'WR-', 400)
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO warehouse_requests (id, warehouse_id, requester_msme_id, needed_capacity, from_date, to_date, notes, status, created_at) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s, 'Pending', %s)",
                    (wr_id, space_id, org_id, needed, from_date, to_date, notes, now_stamp()),
                )
            add_activity_log(conn, space['cluster_id'], user['id'], user['organization_name'], f"Requested {needed} {space['unit']} at {space['name']}", wr_id)
            target_user = space.get('manager_user_id') or space.get('owner_msme_id')
            if target_user:
                push_user_notification(conn, target_user, 'warehouse', f"{wr_id}: {user['organization_name']} requested {needed} {space['unit']} at {space['name']}.", 'warehouses', wr_id)
        return send_json({'ok': True, 'id': wr_id}, 201)

    if action == 'decide' and method == 'PATCH':
        if role not in ('warehouse_manager', 'msme'):
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Not authorized to decide warehouse requests.'}, 403)
        wr_id = str(body.get('requestId') or '')
        decision = str(body.get('decision') or '')
        if decision not in ('Confirmed', 'Declined'):
            return send_json({'errorCode': 'INVALID_DECISION', 'error': 'Invalid warehouse decision.'}, 400)

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT wr.*, w.name AS wh_name, w.unit AS wh_unit, w.available_capacity, "
                    "w.owner_msme_id, w.manager_user_id, w.cluster_id "
                    "FROM warehouse_requests wr JOIN warehouses w ON w.id = wr.warehouse_id "
                    "WHERE wr.id = %s LIMIT 1 FOR UPDATE",
                    (wr_id,),
                )
                wr = cur.fetchone()
                if not wr:
                    return send_json({'errorCode': 'NOT_FOUND', 'error': 'Warehouse request not found.'}, 404)
                if wr['status'] != 'Pending':
                    return send_json({'errorCode': 'INVALID_STATE', 'error': 'Request already processed.'}, 400)

                authorized = (
                    (role == 'warehouse_manager' and (wr['manager_user_id'] == user['id'] or wr['warehouse_id'] == user.get('assigned_warehouse_id')))
                    or (role == 'msme' and wr['owner_msme_id'] == org_id and not wr.get('manager_user_id'))
                )
                if not authorized:
                    return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only the assigned warehouse manager can process this request.'}, 403)

                if decision == 'Confirmed':
                    if int(wr['needed_capacity']) > int(wr['available_capacity']):
                        return send_json({'errorCode': 'INSUFFICIENT_CAPACITY', 'error': f"Only {wr['available_capacity']} {wr['wh_unit']} remaining."}, 400)
                    next_avail = int(wr['available_capacity']) - int(wr['needed_capacity'])
                    next_status = 'Full' if next_avail <= 0 else 'Available'
                    cur.execute("UPDATE warehouse_requests SET status = 'Confirmed' WHERE id = %s", (wr_id,))
                    cur.execute('UPDATE warehouses SET available_capacity = %s, status = %s WHERE id = %s', (next_avail, next_status, wr['warehouse_id']))
                    add_activity_log(conn, wr['cluster_id'], user['id'], user['organization_name'], f"Confirmed warehouse request {wr_id} (-{wr['needed_capacity']} {wr['wh_unit']})", wr_id)
                    push_user_notification(conn, wr['requester_msme_id'], 'warehouse', f"{wr_id}: Your request for {wr['needed_capacity']} {wr['wh_unit']} at {wr['wh_name']} is Confirmed.", 'warehouses', wr_id)
                else:
                    cur.execute("UPDATE warehouse_requests SET status = 'Declined' WHERE id = %s", (wr_id,))
                    add_activity_log(conn, wr['cluster_id'], user['id'], user['organization_name'], f"Declined warehouse request {wr_id}", wr_id)
                    push_user_notification(conn, wr['requester_msme_id'], 'warehouse', f"{wr_id}: Request for {wr['wh_name']} was Declined.", 'warehouses', wr_id)
        return send_json({'ok': True})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported warehouse action.'}, 400)
