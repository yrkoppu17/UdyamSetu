import json
from flask import Blueprint, g, request
from backend.services.transfer_service import complete_stock_transfer
from backend.utils.db import get_db, transaction
from backend.utils.helpers import add_activity_log, next_prefixed_id, now_stamp, push_user_notification, read_json_input, safe_json_loads, send_json
from backend.utils.security import require_auth

logistics_bp = Blueprint('logistics', __name__, url_prefix='/api/logistics')


def _safe_int(val, default=0):
    try:
        return int(val)
    except (TypeError, ValueError):
        return default


@logistics_bp.route('', methods=['POST', 'PATCH', 'DELETE'])
@logistics_bp.route('/', methods=['POST', 'PATCH', 'DELETE'])
@require_auth()
def handle_logistics():
    conn = get_db()
    user = g.current_user
    role = user['role_id']
    org_id = user['org_id']
    method = request.method
    action = request.args.get('action', '')
    body = read_json_input()

    if action == 'offer_create' and method == 'POST':
        if role != 'logistics':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only Logistics Partners can add fleet vehicles.'}, 403)
        vehicle_type = str(body.get('vehicleType') or '').strip()
        vehicle_number = str(body.get('vehicleNumber') or '').strip()
        route = str(body.get('route') or '').strip()
        capacity = _safe_int(body.get('capacity'), 0)
        unit = str(body.get('unit') or 'kg').strip() or 'kg'
        schedule_note = str(body.get('scheduleNote') or '').strip()

        if not vehicle_type or not route or capacity <= 0:
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Vehicle type, route, and positive capacity are required.'}, 400)

        with transaction(conn):
            off_id = next_prefixed_id(conn, 'transport_offers', 'OFF-', 10)
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO transport_offers (id, provider_id, vehicle_type, vehicle_number, route, capacity, unit, schedule_note, availability_status) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'Available')",
                    (off_id, org_id, vehicle_type, vehicle_number, route, capacity, unit, schedule_note),
                )
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Added fleet vehicle {vehicle_type} ({capacity} {unit})", off_id)
        return send_json({'ok': True, 'id': off_id}, 201)

    if action == 'offer_update' and method == 'PATCH':
        if role != 'logistics':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only Logistics Partners can update fleet vehicles.'}, 403)
        offer_id = str(body.get('id') or '')
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM transport_offers WHERE id = %s LIMIT 1', (offer_id,))
            offer = cur.fetchone()
        if not offer or offer['provider_id'] != org_id:
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Vehicle not found or not assigned to your company.'}, 403)

        vehicle_type = str(body.get('vehicleType') if body.get('vehicleType') is not None else offer['vehicle_type']).strip()
        vehicle_number = str(body.get('vehicleNumber') if body.get('vehicleNumber') is not None else offer['vehicle_number']).strip()
        route = str(body.get('route') if body.get('route') is not None else offer['route']).strip()
        capacity = _safe_int(body['capacity'], int(offer['capacity'])) if 'capacity' in body else int(offer['capacity'])
        schedule_note = str(body.get('scheduleNote') if body.get('scheduleNote') is not None else (offer.get('schedule_note') or '')).strip()
        avail_status = str(body.get('availabilityStatus') or offer['availability_status'])
        if avail_status not in ('Available', 'In Transit', 'Maintenance'):
            avail_status = 'Available'
        if not vehicle_type or not route or capacity <= 0:
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Vehicle type, route, and positive capacity are required.'}, 400)

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "UPDATE transport_offers SET vehicle_type = %s, vehicle_number = %s, route = %s, capacity = %s, "
                    "schedule_note = %s, availability_status = %s WHERE id = %s AND provider_id = %s",
                    (vehicle_type, vehicle_number, route, capacity, schedule_note, avail_status, offer_id, org_id),
                )
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Updated vehicle {vehicle_type} status to {avail_status}", offer_id)
        return send_json({'ok': True})

    if action == 'offer_delete' and method in ('DELETE', 'POST'):
        if role != 'logistics':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only Logistics Partners can remove fleet vehicles.'}, 403)
        offer_id = str(body.get('id') or request.args.get('id') or '')
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM transport_offers WHERE id = %s AND provider_id = %s', (offer_id, org_id))
            if not cur.fetchone():
                return send_json({'errorCode': 'FORBIDDEN', 'error': 'Vehicle not found or unauthorized.'}, 403)
            cur.execute(
                "SELECT COUNT(*) AS cnt FROM deliveries "
                "WHERE offer_id = %s AND status IN ('Requested', 'Accepted', 'Scheduled', 'Picked Up', 'In Transit')",
                (offer_id,),
            )
            if int(cur.fetchone()['cnt']) > 0:
                return send_json({
                    'errorCode': 'VEHICLE_HAS_ACTIVE_BOOKINGS',
                    'error': 'Cannot remove a vehicle with active bookings.',
                }, 409)
            cur.execute('DELETE FROM transport_offers WHERE id = %s AND provider_id = %s', (offer_id, org_id))
        conn.commit()
        return send_json({'ok': True})

    if action == 'book' and method == 'POST':
        if role != 'msme':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only MSMEs can request transport bookings.'}, 403)
        offer_id = str(body.get('offerId') or '').strip()
        pickup = str(body.get('pickup') or '').strip()
        destination = str(body.get('destination') or '').strip()
        load_qty = _safe_int(body.get('loadQty'), 0)
        sched_date = str(body.get('date') or '').strip()
        is_shared_pool = 1 if body.get('isSharedPool') else 0
        linked_req_id = str(body.get('linkedRequestId') or '').strip() or None
        notes = str(body.get('notes') or '').strip()

        if not offer_id:
            return send_json({'errorCode': 'INVALID_VEHICLE', 'error': 'Select a valid vehicle before booking transport.'}, 400)
        if not pickup or not destination or not sched_date or load_qty <= 0:
            return send_json({'errorCode': 'VALIDATION_FIELDS', 'error': 'Pickup, destination, date, and positive load weight are required.'}, 400)

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM transport_offers WHERE id = %s LIMIT 1 FOR UPDATE', (offer_id,))
                offer = cur.fetchone()
                if not offer:
                    return send_json({'errorCode': 'INVALID_VEHICLE', 'error': 'Selected vehicle was not found.'}, 404)
                if offer['availability_status'] != 'Available':
                    return send_json({'errorCode': 'VEHICLE_UNAVAILABLE', 'error': 'Selected vehicle is not currently available.'}, 400)

                provider_id = offer['provider_id']
                vehicle_type = offer['vehicle_type']
                total_cap = int(offer['capacity'])
                unit = offer['unit']

                if load_qty > total_cap:
                    return send_json({'errorCode': 'LOAD_EXCEEDS_CAPACITY', 'error': f"Load exceeds vehicle capacity ({total_cap} {unit})."}, 400)

                if linked_req_id:
                    cur.execute(
                        'SELECT id, requester_msme_id, status, linked_transport_id FROM stock_requests WHERE id = %s LIMIT 1 FOR UPDATE',
                        (linked_req_id,),
                    )
                    sr = cur.fetchone()
                    if not sr or sr['requester_msme_id'] != org_id or sr['status'] != 'Approved' or sr.get('linked_transport_id'):
                        return send_json({
                            'errorCode': 'INVALID_LINKED_REQUEST',
                            'error': 'Linked stock request must be an approved, unbooked request owned by your MSME.',
                        }, 400)

                tb_id = next_prefixed_id(conn, 'deliveries', 'TB-', 3000)
                participants = [{'msmeId': org_id, 'loadQty': load_qty, 'note': notes or 'Primary shipment'}]
                history = [{'status': 'Requested', 'at': now_stamp(), 'by': user['organization_name']}]

                cur.execute(
                    "INSERT INTO deliveries (id, provider_id, requester_msme_id, offer_id, vehicle_type, pickup, destination, "
                    "total_capacity, used_capacity, unit, scheduled_date, status, is_shared_pool, linked_request_id, notes, participants_json, history_json) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'Requested', %s, %s, %s, %s, %s)",
                    (
                        tb_id, provider_id, org_id, offer_id, vehicle_type, pickup, destination,
                        total_cap, load_qty, unit, sched_date, is_shared_pool, linked_req_id, notes,
                        json.dumps(participants), json.dumps(history),
                    ),
                )
                if linked_req_id:
                    cur.execute(
                        'UPDATE stock_requests SET linked_transport_id = %s WHERE id = %s AND requester_msme_id = %s',
                        (tb_id, linked_req_id, org_id),
                    )
                cur.execute('SELECT user_id FROM logistics_partners WHERE id = %s', (provider_id,))
                lp_row = cur.fetchone()
                lp_user_id = lp_row['user_id'] if lp_row else None

            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Requested transport {pickup} -> {destination} ({vehicle_type})", tb_id)
            push_user_notification(conn, lp_user_id, 'transport', f"{tb_id}: New transport booking request from {user['organization_name']} ({pickup} to {destination}).", 'logistics', tb_id)
        return send_json({'ok': True, 'id': tb_id}, 201)

    if action == 'join' and method == 'POST':
        if role != 'msme':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only MSMEs can join shared transport.'}, 403)
        tb_id = str(body.get('bookingId') or '')
        load_qty = _safe_int(body.get('loadQty'), 0)
        note = str(body.get('note') or '').strip()

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM deliveries WHERE id = %s LIMIT 1 FOR UPDATE', (tb_id,))
                tb = cur.fetchone()
                if not tb or not tb['is_shared_pool']:
                    return send_json({'errorCode': 'NOT_FOUND', 'error': 'Shared transport booking not found.'}, 404)
                if tb['status'] not in ('Requested', 'Accepted', 'Scheduled'):
                    return send_json({'errorCode': 'INVALID_STATE', 'error': 'Transport is already dispatched or completed.'}, 400)

                remaining = int(tb['total_capacity']) - int(tb['used_capacity'])
                if load_qty <= 0 or load_qty > remaining or not note:
                    return send_json({'errorCode': 'INVALID_LOAD', 'error': f"Provide cargo description and load between 1 and {remaining} {tb['unit']}."}, 400)

                participants = safe_json_loads(tb.get('participants_json'), [])
                if any(p.get('msmeId') == org_id for p in participants):
                    return send_json({'errorCode': 'ALREADY_JOINED', 'error': 'Your MSME has already joined this shared load.'}, 409)

                participants.append({'msmeId': org_id, 'loadQty': load_qty, 'note': note})
                new_used = int(tb['used_capacity']) + load_qty

                cur.execute(
                    'UPDATE deliveries SET used_capacity = %s, is_shared_pool = 1, participants_json = %s WHERE id = %s',
                    (new_used, json.dumps(participants), tb_id),
                )
                cur.execute('SELECT user_id FROM logistics_partners WHERE id = %s', (tb['provider_id'],))
                lp_row = cur.fetchone()
                lp_user_id = lp_row['user_id'] if lp_row else None

            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Joined shared transport {tb_id} with {load_qty} {tb['unit']} load", tb_id)
            push_user_notification(conn, tb['requester_msme_id'], 'transport', f"{user['organization_name']} joined shared load {tb_id} (+{load_qty} {tb['unit']}).", 'logistics', tb_id)
            push_user_notification(conn, lp_user_id, 'transport', f"{user['organization_name']} joined booking {tb_id} (+{load_qty} {tb['unit']}).", 'logistics', tb_id)
        return send_json({'ok': True})

    if action == 'status' and method == 'PATCH':
        if role != 'logistics':
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'Only the assigned Logistics Partner can update delivery status.'}, 403)
        tb_id = str(body.get('bookingId') or '')
        next_status = str(body.get('status') or '')

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM deliveries WHERE id = %s LIMIT 1 FOR UPDATE', (tb_id,))
                tb = cur.fetchone()
                if not tb or tb['provider_id'] != org_id:
                    return send_json({'errorCode': 'FORBIDDEN', 'error': 'Booking not found or not assigned to your company.'}, 403)

                valid_next = {
                    'Requested': ('Accepted', 'Rejected'),
                    'Accepted': ('Scheduled',),
                    'Scheduled': ('Picked Up',),
                    'Picked Up': ('In Transit',),
                    'In Transit': ('Delivered',),
                }
                if next_status not in valid_next.get(tb['status'], ()):
                    return send_json({'errorCode': 'INVALID_TRANSITION', 'error': 'Invalid delivery status transition.'}, 400)

                hist = safe_json_loads(tb.get('history_json'), [])
                hist.append({'status': next_status, 'at': now_stamp(), 'by': user['organization_name']})
                participants = safe_json_loads(tb.get('participants_json'), [])

                cur.execute('UPDATE deliveries SET status = %s, history_json = %s WHERE id = %s', (next_status, json.dumps(hist), tb_id))
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Updated booking {tb_id} to {next_status}", tb_id)

            for pt in participants:
                push_user_notification(conn, pt.get('msmeId'), 'transport', f"Booking {tb_id} ({tb['pickup']} -> {tb['destination']}) is now {next_status}.", 'logistics', tb_id)

            if tb.get('linked_request_id'):
                with conn.cursor() as cur:
                    cur.execute('SELECT * FROM stock_requests WHERE id = %s FOR UPDATE', (tb['linked_request_id'],))
                    sr = cur.fetchone()
                if sr and sr['status'] not in ('Rejected', 'Cancelled', 'Completed'):
                    sr_hist = safe_json_loads(sr.get('history_json'), [])
                    if next_status in ('Scheduled', 'Picked Up') and sr['status'] == 'Approved':
                        sr_hist.append({'status': 'Ready for Pickup', 'at': now_stamp(), 'by': user['organization_name'], 'note': f"Transport {tb_id} {next_status}"})
                        with conn.cursor() as cur:
                            cur.execute("UPDATE stock_requests SET status = 'Ready for Pickup', history_json = %s WHERE id = %s", (json.dumps(sr_hist), sr['id']))
                        push_user_notification(conn, sr['provider_msme_id'], 'transport', f"{sr['id']} is Ready for Pickup (booking {tb_id}).", 'stock-requests', sr['id'])
                        push_user_notification(conn, sr['requester_msme_id'], 'transport', f"{sr['id']} is Ready for Pickup (booking {tb_id}).", 'stock-requests', sr['id'])
                    elif next_status == 'In Transit' and sr['status'] in ('Approved', 'Ready for Pickup'):
                        sr_hist.append({'status': 'In Transit', 'at': now_stamp(), 'by': user['organization_name'], 'note': f"Transport {tb_id} in transit"})
                        with conn.cursor() as cur:
                            cur.execute("UPDATE stock_requests SET status = 'In Transit', history_json = %s WHERE id = %s", (json.dumps(sr_hist), sr['id']))
                        push_user_notification(conn, sr['requester_msme_id'], 'transport', f"{sr['id']} ({sr['product_name']}) is now In Transit.", 'stock-requests', sr['id'])
                    elif next_status == 'Delivered':
                        sr_hist.append({'status': 'Completed', 'at': now_stamp(), 'by': user['organization_name'], 'note': f"Delivered via {tb_id}"})
                        with conn.cursor() as cur:
                            cur.execute("UPDATE stock_requests SET status = 'Completed', history_json = %s WHERE id = %s", (json.dumps(sr_hist), sr['id']))
                        complete_stock_transfer(conn, sr)
        return send_json({'ok': True})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported logistics action.'}, 400)
