import json
from flask import Blueprint, g, request
from backend.services.transfer_service import complete_stock_transfer, get_available_surplus_for_item
from backend.utils.db import get_db, transaction
from backend.utils.helpers import add_activity_log, next_prefixed_id, now_stamp, push_user_notification, read_json_input, safe_json_loads, send_json
from backend.utils.security import require_auth

stock_requests_bp = Blueprint('stock_requests', __name__, url_prefix='/api/stock-requests')


def _safe_int(val, default=0):
    try:
        return int(val)
    except (TypeError, ValueError):
        return default


@stock_requests_bp.route('', methods=['POST', 'PATCH'])
@stock_requests_bp.route('/', methods=['POST', 'PATCH'])
@require_auth(['msme'])
def handle_stock_requests():
    conn = get_db()
    user = g.current_user
    org_id = user['org_id']
    method = request.method
    action = request.args.get('action', '')
    body = read_json_input()

    if method == 'POST' and action in ('', 'create'):
        item_id = str(body.get('itemId') or '')
        qty = _safe_int(body.get('qty'), 0)
        required_date = str(body.get('requiredDate') or '').strip()
        pickup_location = str(body.get('pickupLocation') or '').strip()
        message = str(body.get('message') or '').strip()

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT i.*, si.is_shared, si.shared_qty FROM inventory i "
                    "JOIN shared_inventory si ON si.item_id = i.id WHERE i.id = %s LIMIT 1 FOR UPDATE",
                    (item_id,),
                )
                item = cur.fetchone()

                if not item or not item['is_shared'] or int(item['shared_qty']) <= 0:
                    return send_json({'errorCode': 'PRIVATE_ITEM', 'error': 'This stock item is private and not available for request.'}, 403)
                if item['owner_msme_id'] == org_id:
                    return send_json({'errorCode': 'OWN_ITEM_REQUEST', 'error': 'You cannot request your own stock item.'}, 400)
                if qty <= 0:
                    return send_json({'errorCode': 'INVALID_QTY', 'error': 'Requested quantity must be greater than zero.'}, 400)

                avail = get_available_surplus_for_item(conn, item)
                if qty > avail:
                    return send_json({'errorCode': 'QTY_EXCEEDS_AVAILABLE', 'error': f"Requested quantity ({qty}) exceeds available shared stock ({avail})."}, 400)
                if not required_date or not pickup_location:
                    return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Required date and pickup location are mandatory.'}, 400)

                cur.execute(
                    "SELECT COUNT(*) AS cnt FROM stock_requests WHERE requester_msme_id = %s AND item_id = %s AND status = 'Pending'",
                    (org_id, item_id),
                )
                dup_cnt = int(cur.fetchone()['cnt'])
                if dup_cnt > 0:
                    return send_json({'errorCode': 'DUPLICATE_REQUEST', 'error': 'You already have an active pending request for this item.'}, 409)

                req_id = next_prefixed_id(conn, 'stock_requests', 'SR-', 1000)
                cur.execute('SELECT business_name, owner_user_id FROM msmes WHERE id = %s', (item['owner_msme_id'],))
                provider = cur.fetchone()

                history = [{
                    'status': 'Pending',
                    'at': now_stamp(),
                    'by': user['organization_name'],
                    'note': message or 'Stock request submitted',
                }]

                cur.execute(
                    "INSERT INTO stock_requests (id, requester_msme_id, provider_msme_id, item_id, product_name, qty, unit, "
                    "required_date, pickup_location, message, status, reject_reason, linked_transport_id, history_json, created_at) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NULL, %s, %s)",
                    (
                        req_id, org_id, item['owner_msme_id'], item_id, item['name'], qty, item['unit'],
                        required_date, pickup_location, message, 'Pending', '', json.dumps(history), now_stamp(),
                    ),
                )
            prov_name = provider['business_name'] if provider else item['owner_msme_id']
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Requested {qty} {item['unit']} of {item['name']} from {prov_name}", req_id)
            if provider:
                push_user_notification(conn, provider['owner_user_id'], 'inventory_request', f"{req_id}: {user['organization_name']} requested {qty} {item['unit']} of {item['name']}.", 'stock-requests', req_id)

        return send_json({'ok': True, 'id': req_id}, 201)

    req_id = str(body.get('requestId') or '')
    if not req_id:
        return send_json({'errorCode': 'MISSING_ID', 'error': 'Request ID is required.'}, 400)

    with conn.cursor() as cur:
        cur.execute('SELECT * FROM stock_requests WHERE id = %s LIMIT 1', (req_id,))
        req_row = cur.fetchone()
    if not req_row:
        return send_json({'errorCode': 'NOT_FOUND', 'error': 'Stock request not found.'}, 404)

    if action == 'approve' and method == 'PATCH':
        if req_row['provider_msme_id'] != org_id:
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only the providing MSME can approve this request.'}, 403)
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM stock_requests WHERE id = %s LIMIT 1 FOR UPDATE', (req_id,))
                req_row = cur.fetchone()
                if not req_row or req_row['status'] != 'Pending':
                    return send_json({'errorCode': 'INVALID_STATE', 'error': 'Only pending requests can be approved.'}, 400)
                cur.execute(
                    'SELECT i.*, si.is_shared, si.shared_qty FROM inventory i '
                    'JOIN shared_inventory si ON si.item_id = i.id WHERE i.id = %s FOR UPDATE',
                    (req_row['item_id'],),
                )
                item = cur.fetchone()
                avail = get_available_surplus_for_item(conn, item) if item else 0
                if int(req_row['qty']) > avail:
                    return send_json({'errorCode': 'QTY_EXCEEDS_AVAILABLE', 'error': f"Cannot approve: only {avail} {req_row['unit']} currently available."}, 400)

                hist = safe_json_loads(req_row.get('history_json'), [])
                hist.append({'status': 'Approved', 'at': now_stamp(), 'by': user['organization_name'], 'note': 'Approved and surplus quantity reserved'})
                cur.execute("UPDATE stock_requests SET status = 'Approved', history_json = %s WHERE id = %s", (json.dumps(hist), req_id))
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Approved stock request {req_id} ({req_row['qty']} {req_row['unit']} {req_row['product_name']})", req_id)
            push_user_notification(conn, req_row['requester_msme_id'], 'request_accepted', f"{req_id}: {user['organization_name']} approved your request for {req_row['qty']} {req_row['unit']} of {req_row['product_name']}.", 'stock-requests', req_id)
        return send_json({'ok': True})

    if action == 'reject' and method == 'PATCH':
        if req_row['provider_msme_id'] != org_id:
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only the providing MSME can reject this request.'}, 403)
        reason = str(body.get('reason') or '').strip()
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM stock_requests WHERE id = %s LIMIT 1 FOR UPDATE', (req_id,))
                req_row = cur.fetchone()
                if not req_row or req_row['status'] != 'Pending':
                    return send_json({'errorCode': 'INVALID_STATE', 'error': 'Only pending requests can be rejected.'}, 400)
                hist = safe_json_loads(req_row.get('history_json'), [])
                hist.append({'status': 'Rejected', 'at': now_stamp(), 'by': user['organization_name'], 'note': reason or 'Declined by provider'})
                cur.execute("UPDATE stock_requests SET status = 'Rejected', reject_reason = %s, history_json = %s WHERE id = %s", (reason, json.dumps(hist), req_id))
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Rejected stock request {req_id}", req_id)
            suffix = f" Reason: {reason}" if reason else ''
            push_user_notification(conn, req_row['requester_msme_id'], 'inventory_request', f"{req_id} was rejected by {user['organization_name']}.{suffix}", 'stock-requests', req_id)
        return send_json({'ok': True})

    if action == 'cancel' and method == 'PATCH':
        if req_row['requester_msme_id'] != org_id:
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only the requesting MSME can cancel this request.'}, 403)
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM stock_requests WHERE id = %s LIMIT 1 FOR UPDATE', (req_id,))
                req_row = cur.fetchone()
                if not req_row or req_row['status'] not in ('Pending', 'Approved'):
                    return send_json({'errorCode': 'INVALID_STATE', 'error': 'Requests in transit or completed cannot be cancelled.'}, 400)
                hist = safe_json_loads(req_row.get('history_json'), [])
                hist.append({'status': 'Cancelled', 'at': now_stamp(), 'by': user['organization_name'], 'note': 'Cancelled by requester'})
                cur.execute("UPDATE stock_requests SET status = 'Cancelled', history_json = %s WHERE id = %s", (json.dumps(hist), req_id))
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Cancelled stock request {req_id}", req_id)
            push_user_notification(conn, req_row['provider_msme_id'], 'inventory_request', f"{req_id} for {req_row['product_name']} was cancelled by {user['organization_name']}.", 'stock-requests', req_id)
        return send_json({'ok': True})

    if action == 'advance' and method == 'PATCH':
        if req_row['provider_msme_id'] != org_id:
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only the providing MSME can advance fulfillment status.'}, 403)
        order = ['Pending', 'Approved', 'Ready for Pickup', 'In Transit', 'Completed']

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM stock_requests WHERE id = %s LIMIT 1 FOR UPDATE', (req_id,))
                req_row = cur.fetchone()
                if not req_row or req_row['status'] not in order:
                    return send_json({'errorCode': 'INVALID_STATE', 'error': 'Cannot advance from current status.'}, 400)
                idx = order.index(req_row['status'])
                if idx < 1 or idx >= len(order) - 1:
                    return send_json({'errorCode': 'INVALID_STATE', 'error': 'Cannot advance from current status.'}, 400)

                next_status = order[idx + 1]
                hist = safe_json_loads(req_row.get('history_json'), [])
                hist.append({'status': next_status, 'at': now_stamp(), 'by': user['organization_name'], 'note': f"Updated to {next_status}"})
                cur.execute('UPDATE stock_requests SET status = %s, history_json = %s WHERE id = %s', (next_status, json.dumps(hist), req_id))
                if req_row.get('linked_transport_id'):
                    map_to_tb = {'Ready for Pickup': 'Scheduled', 'In Transit': 'In Transit', 'Completed': 'Delivered'}
                    if next_status in map_to_tb:
                        cur.execute('SELECT * FROM deliveries WHERE id = %s FOR UPDATE', (req_row['linked_transport_id'],))
                        tb = cur.fetchone()
                        if tb:
                            tb_hist = safe_json_loads(tb.get('history_json'), [])
                            tb_hist.append({'status': map_to_tb[next_status], 'at': now_stamp(), 'by': user['organization_name']})
                            cur.execute('UPDATE deliveries SET status = %s, history_json = %s WHERE id = %s', (map_to_tb[next_status], json.dumps(tb_hist), tb['id']))

            if next_status == 'Completed':
                complete_stock_transfer(conn, req_row)
            else:
                add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Updated {req_id} status to {next_status}", req_id)
                push_user_notification(conn, req_row['requester_msme_id'], 'transport', f"{req_id} ({req_row['product_name']}) is now {next_status}.", 'stock-requests', req_id)
        return send_json({'ok': True, 'status': next_status})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported stock request action.'}, 400)
