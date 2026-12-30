import pymysql
from flask import Blueprint, g, request
from backend.services.transfer_service import cancel_pending_requests_on_private, get_reserved_qty_for_item
from backend.utils.db import get_db, transaction
from backend.utils.helpers import add_activity_log, next_prefixed_id, read_json_input, send_json
from backend.utils.security import require_auth

inventory_bp = Blueprint('inventory', __name__, url_prefix='/api/inventory')
MAX_BARCODE_LENGTH = 64


def _safe_int(val, default=-1):
    if isinstance(val, bool):
        return default
    if isinstance(val, float) and not val.is_integer():
        return default
    try:
        return int(val)
    except (TypeError, ValueError):
        return default


def _normalize_barcode(raw) -> tuple[str | None, str | None]:
    if raw is None:
        return None, None
    val = str(raw).strip()
    if not val:
        return None, None
    if len(val) > MAX_BARCODE_LENGTH or any(ord(ch) < 32 or ord(ch) == 127 for ch in val):
        return None, f'Barcode must be 1 to {MAX_BARCODE_LENGTH} printable characters.'
    return val, None


def _is_duplicate_barcode_error(exc: pymysql.err.IntegrityError) -> bool:
    return bool(exc.args and exc.args[0] == 1062 and 'barcode' in str(exc).lower())


def _serialize_item(conn, row: dict) -> dict:
    reserved = get_reserved_qty_for_item(conn, row['id'])
    shared_qty = int(row['shared_qty'] or 0)
    is_shared = bool(row['is_shared'])
    return {
        'id': row['id'],
        'name': row['name'],
        'barcode': row.get('barcode') or '',
        'description': row.get('description') or '',
        'category': row['category'],
        'qty': int(row['qty']),
        'unit': row['unit'],
        'minLevel': int(row['min_level']),
        'warehouse': row['warehouse_location'],
        'warehouseId': row['warehouse_id'],
        'ownerId': row['owner_msme_id'],
        'sharedQty': shared_qty,
        'isShared': is_shared,
        'reservedQty': reserved,
        'availableSurplus': max(0, shared_qty - reserved) if (is_shared and shared_qty > 0) else 0,
    }


def _barcode_in_use(conn, org_id: str, barcode: str, exclude_id: str | None = None) -> bool:
    with conn.cursor() as cur:
        if exclude_id:
            cur.execute(
                'SELECT 1 FROM inventory WHERE owner_msme_id = %s AND barcode = %s AND id <> %s LIMIT 1',
                (org_id, barcode, exclude_id),
            )
        else:
            cur.execute(
                'SELECT 1 FROM inventory WHERE owner_msme_id = %s AND barcode = %s LIMIT 1',
                (org_id, barcode),
            )
        return cur.fetchone() is not None


def _make_item_private(conn, user: dict, item: dict):
    with conn.cursor() as cur:
        cur.execute('UPDATE shared_inventory SET is_shared = 0 WHERE item_id = %s', (item['id'],))
    cancel_pending_requests_on_private(conn, user, item)
    add_activity_log(
        conn,
        user.get('cluster_id'),
        user['id'],
        user['organization_name'],
        f"Disabled Share with Everyone for {item['name']} (now Private)",
        item['id'],
    )


@inventory_bp.route('', methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
@inventory_bp.route('/', methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
@require_auth(['msme'])
def handle_inventory():
    conn = get_db()
    user = g.current_user
    org_id = user['org_id']
    method = request.method
    action = request.args.get('action', '')

    if method == 'GET':
        if action == 'lookup_barcode':
            barcode, bc_err = _normalize_barcode(request.args.get('barcode'))
            if bc_err or not barcode:
                return send_json({
                    'errorCode': 'INVALID_BARCODE',
                    'error': bc_err or 'Enter or scan a valid barcode.',
                }, 400)
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT i.*, si.is_shared, si.shared_qty "
                    "FROM inventory i JOIN shared_inventory si ON si.item_id = i.id "
                    "WHERE i.owner_msme_id = %s AND i.barcode = %s LIMIT 1",
                    (org_id, barcode),
                )
                row = cur.fetchone()
            if not row:
                return send_json({'found': False, 'barcode': barcode})
            return send_json({'found': True, 'item': _serialize_item(conn, row)})
        return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported inventory operation.'}, 400)

    body = read_json_input()

    if method == 'POST' and action in ('', 'create'):
        name = str(body.get('name') or '').strip()
        barcode, bc_err = _normalize_barcode(body.get('barcode'))
        description = str(body.get('description') or '').strip()
        category = str(body.get('category') or 'Packaging').strip() or 'Packaging'
        unit = str(body.get('unit') or 'units').strip() or 'units'
        qty = _safe_int(body.get('qty'), -1)
        min_level = _safe_int(body.get('minLevel'), -1)
        warehouse = str(body.get('warehouse') or '').strip()
        share_with_everyone = bool(body.get('isShared'))
        shared_qty = _safe_int(body.get('sharedQty'), 0) if share_with_everyone else 0

        if bc_err:
            return send_json({'errorCode': 'INVALID_BARCODE', 'error': bc_err}, 400)

        if not name or not warehouse or qty < 0 or min_level < 0:
            return send_json({
                'errorCode': 'INVALID_INVENTORY_FIELDS',
                'error': 'Provide valid product name, warehouse location, and non-negative quantities.',
            }, 400)

        if share_with_everyone:
            if qty <= 0:
                return send_json({'errorCode': 'CANNOT_SHARE_ZERO', 'error': 'Cannot share an out-of-stock item.'}, 400)
            if shared_qty <= 0:
                shared_qty = (qty - min_level) if qty > min_level else qty
            if shared_qty > qty:
                return send_json({'errorCode': 'SHARED_EXCEEDS_QTY', 'error': 'Shared quantity cannot exceed available stock.'}, 400)

        if barcode and _barcode_in_use(conn, org_id, barcode):
            return send_json({'errorCode': 'BARCODE_EXISTS', 'error': 'This barcode is already linked to another item in your inventory.'}, 409)

        alpha = ''.join(ch for ch in category[:3] if ch.isalpha()).upper()
        prefix = alpha or 'INV'

        try:
            with transaction(conn):
                item_id = next_prefixed_id(conn, 'inventory', f"{prefix}-", 100)
                with conn.cursor() as cur:
                    cur.execute(
                        "INSERT INTO inventory (id, owner_msme_id, name, barcode, description, category, qty, unit, min_level, warehouse_location, warehouse_id) "
                        "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NULL)",
                        (item_id, org_id, name, barcode, description, category, qty, unit, min_level, warehouse),
                    )
                    cur.execute(
                        "INSERT INTO shared_inventory (item_id, owner_msme_id, is_shared, shared_qty, visibility) "
                        "VALUES (%s, %s, %s, %s, %s)",
                        (item_id, org_id, 1 if share_with_everyone else 0, shared_qty, 'everyone'),
                    )
                tag = ' [Shared with Everyone]' if share_with_everyone else ' [Private]'
                add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Added inventory item {name} ({qty} {unit}){tag}", item_id)
        except pymysql.err.IntegrityError as exc:
            if _is_duplicate_barcode_error(exc):
                return send_json({'errorCode': 'BARCODE_EXISTS', 'error': 'This barcode is already linked to another item in your inventory.'}, 409)
            raise

        return send_json({'ok': True, 'id': item_id}, 201)

    item_id = str(body.get('id') or request.args.get('id') or '')
    if not item_id:
        return send_json({'errorCode': 'MISSING_ID', 'error': 'Inventory item ID is required.'}, 400)

    with conn.cursor() as cur:
        cur.execute(
            "SELECT i.*, si.is_shared, si.shared_qty "
            "FROM inventory i JOIN shared_inventory si ON si.item_id = i.id "
            "WHERE i.id = %s LIMIT 1",
            (item_id,),
        )
        item = cur.fetchone()

    if not item:
        return send_json({'errorCode': 'NOT_FOUND', 'error': 'Inventory item not found.'}, 404)
    if item['owner_msme_id'] != org_id:
        return send_json({'errorCode': 'FORBIDDEN', 'error': 'You cannot access or modify another MSME inventory item.'}, 403)

    if method == 'PUT' or (method == 'PATCH' and action == 'edit'):
        name = str(body.get('name') or '').strip()
        if 'barcode' in body:
            barcode, bc_err = _normalize_barcode(body.get('barcode'))
            if bc_err:
                return send_json({'errorCode': 'INVALID_BARCODE', 'error': bc_err}, 400)
        else:
            barcode = item.get('barcode')
        description = str(body.get('description') or '').strip()
        category = str(body.get('category') if body.get('category') is not None else item['category']).strip()
        unit = str(body.get('unit') if body.get('unit') is not None else item['unit']).strip()
        qty = _safe_int(body.get('qty') if 'qty' in body else item['qty'], -1)
        min_level = _safe_int(body.get('minLevel') if 'minLevel' in body else item['min_level'], -1)
        warehouse = str(body.get('warehouse') if body.get('warehouse') is not None else item['warehouse_location']).strip()

        if not name or not warehouse or qty < 0 or min_level < 0:
            return send_json({
                'errorCode': 'INVALID_INVENTORY_FIELDS',
                'error': 'Provide valid product name, warehouse location, and non-negative quantities.',
            }, 400)

        if barcode and _barcode_in_use(conn, org_id, barcode, exclude_id=item_id):
            return send_json({'errorCode': 'BARCODE_EXISTS', 'error': 'This barcode is already linked to another item in your inventory.'}, 409)

        try:
            with transaction(conn):
                with conn.cursor() as cur:
                    cur.execute(
                        "SELECT i.*, si.is_shared, si.shared_qty "
                        "FROM inventory i JOIN shared_inventory si ON si.item_id = i.id "
                        "WHERE i.id = %s LIMIT 1 FOR UPDATE",
                        (item_id,),
                    )
                    locked = cur.fetchone()
                    if not locked:
                        return send_json({'errorCode': 'NOT_FOUND', 'error': 'Inventory item not found.'}, 404)
                    reserved = get_reserved_qty_for_item(conn, item_id)
                    if qty < reserved:
                        return send_json({
                            'errorCode': 'BELOW_RESERVED',
                            'error': f"Quantity cannot go below currently reserved stock ({reserved} {unit}).",
                        }, 400)

                    shared_qty = min(int(locked['shared_qty']), qty)
                    is_shared = 1 if (shared_qty > 0 and bool(locked['is_shared'])) else 0
                    cur.execute(
                        "UPDATE inventory SET name = %s, barcode = %s, description = %s, category = %s, qty = %s, unit = %s, "
                        "min_level = %s, warehouse_location = %s WHERE id = %s AND owner_msme_id = %s",
                        (name, barcode, description, category, qty, unit, min_level, warehouse, item_id, org_id),
                    )
                    cur.execute(
                        "UPDATE shared_inventory SET shared_qty = %s, is_shared = %s WHERE item_id = %s",
                        (shared_qty, is_shared, item_id),
                    )
                add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Updated inventory item {name}", item_id)
        except pymysql.err.IntegrityError as exc:
            if _is_duplicate_barcode_error(exc):
                return send_json({'errorCode': 'BARCODE_EXISTS', 'error': 'This barcode is already linked to another item in your inventory.'}, 409)
            raise
        return send_json({'ok': True})

    if method == 'DELETE' or (method == 'POST' and action == 'delete'):
        with conn.cursor() as cur:
            cur.execute(
                "SELECT COUNT(*) AS cnt FROM stock_requests "
                "WHERE item_id = %s AND status IN ('Pending', 'Approved', 'Ready for Pickup', 'In Transit')",
                (item_id,),
            )
            active_cnt = int(cur.fetchone()['cnt'])
        if active_cnt > 0:
            return send_json({
                'errorCode': 'ITEM_HAS_ACTIVE_REQUESTS',
                'error': 'Cannot delete item while active stock requests are pending or in transit.',
            }, 409)

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute('DELETE FROM inventory WHERE id = %s AND owner_msme_id = %s', (item_id, org_id))
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Deleted inventory item {item['name']}", item_id)
        return send_json({'ok': True})

    if method == 'PATCH' and action == 'adjust':
        next_qty = _safe_int(body.get('qty'), -1)
        if next_qty < 0:
            return send_json({'errorCode': 'INVALID_QTY', 'error': 'Adjusted quantity must be a non-negative integer.'}, 400)

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT i.*, si.is_shared, si.shared_qty "
                    "FROM inventory i JOIN shared_inventory si ON si.item_id = i.id "
                    "WHERE i.id = %s LIMIT 1 FOR UPDATE",
                    (item_id,),
                )
                locked = cur.fetchone()
                reserved = get_reserved_qty_for_item(conn, item_id)
                if next_qty < reserved:
                    return send_json({
                        'errorCode': 'BELOW_RESERVED',
                        'error': f"Quantity cannot go below currently reserved stock ({reserved}).",
                    }, 400)
                shared_qty = min(int(locked['shared_qty']), next_qty)
                is_shared = 1 if (shared_qty > 0 and bool(locked['is_shared'])) else 0
                cur.execute('UPDATE inventory SET qty = %s WHERE id = %s AND owner_msme_id = %s', (next_qty, item_id, org_id))
                cur.execute('UPDATE shared_inventory SET shared_qty = %s, is_shared = %s WHERE item_id = %s', (shared_qty, is_shared, item_id))
            add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Adjusted stock for {item['name']} to {next_qty} {item['unit']}", item_id)
        return send_json({'ok': True})

    if method == 'PATCH' and action == 'scan_adjust':
        direction = str(body.get('direction') or '').strip().lower()
        delta = _safe_int(body.get('qty'), 0)
        if direction not in ('in', 'out') or delta <= 0:
            return send_json({'errorCode': 'INVALID_QTY', 'error': 'Choose Stock In or Stock Out with a positive integer quantity.'}, 400)

        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT i.*, si.is_shared, si.shared_qty "
                    "FROM inventory i JOIN shared_inventory si ON si.item_id = i.id "
                    "WHERE i.id = %s LIMIT 1 FOR UPDATE",
                    (item_id,),
                )
                locked = cur.fetchone()
                if not locked:
                    return send_json({'errorCode': 'NOT_FOUND', 'error': 'Inventory item not found.'}, 404)
                reserved = get_reserved_qty_for_item(conn, item_id)
                cur_qty = int(locked['qty'])
                next_qty = cur_qty + delta if direction == 'in' else cur_qty - delta
                if next_qty < 0:
                    return send_json({
                        'errorCode': 'INSUFFICIENT_STOCK',
                        'error': f"Cannot stock out {delta} {locked['unit']}; only {cur_qty} {locked['unit']} available.",
                    }, 400)
                if next_qty < reserved:
                    return send_json({
                        'errorCode': 'BELOW_RESERVED',
                        'error': f"Quantity cannot go below currently reserved stock ({reserved} {locked['unit']}).",
                    }, 400)
                shared_qty = min(int(locked['shared_qty']), next_qty)
                is_shared = 1 if (shared_qty > 0 and bool(locked['is_shared'])) else 0
                cur.execute('UPDATE inventory SET qty = %s WHERE id = %s AND owner_msme_id = %s', (next_qty, item_id, org_id))
                cur.execute('UPDATE shared_inventory SET shared_qty = %s, is_shared = %s WHERE item_id = %s', (shared_qty, is_shared, item_id))
                locked['qty'] = next_qty
                locked['shared_qty'] = shared_qty
                locked['is_shared'] = is_shared
            verb = 'In' if direction == 'in' else 'Out'
            sign = '+' if direction == 'in' else '-'
            add_activity_log(
                conn,
                user.get('cluster_id'),
                user['id'],
                user['organization_name'],
                f"Scanned Stock {verb} ({sign}{delta} {locked['unit']}) for {locked['name']} -> {next_qty} {locked['unit']}",
                item_id,
            )
            serialized = _serialize_item(conn, locked)
        return send_json({'ok': True, 'item': serialized})

    if method == 'PATCH' and action == 'link_barcode':
        barcode, bc_err = _normalize_barcode(body.get('barcode'))
        if bc_err or not barcode:
            return send_json({'errorCode': 'INVALID_BARCODE', 'error': bc_err or 'Enter or scan a valid barcode.'}, 400)

        try:
            with transaction(conn):
                with conn.cursor() as cur:
                    cur.execute(
                        "SELECT i.*, si.is_shared, si.shared_qty "
                        "FROM inventory i JOIN shared_inventory si ON si.item_id = i.id "
                        "WHERE i.id = %s LIMIT 1 FOR UPDATE",
                        (item_id,),
                    )
                    locked = cur.fetchone()
                    if not locked:
                        return send_json({'errorCode': 'NOT_FOUND', 'error': 'Inventory item not found.'}, 404)
                    cur.execute(
                        'SELECT 1 FROM inventory WHERE owner_msme_id = %s AND barcode = %s AND id <> %s LIMIT 1',
                        (org_id, barcode, item_id),
                    )
                    if cur.fetchone():
                        return send_json({'errorCode': 'BARCODE_EXISTS', 'error': 'This barcode is already linked to another item in your inventory.'}, 409)
                    cur.execute('UPDATE inventory SET barcode = %s WHERE id = %s AND owner_msme_id = %s', (barcode, item_id, org_id))
                    locked['barcode'] = barcode
                add_activity_log(
                    conn,
                    user.get('cluster_id'),
                    user['id'],
                    user['organization_name'],
                    f"Linked barcode {barcode} to {locked['name']}",
                    item_id,
                )
                serialized = _serialize_item(conn, locked)
        except pymysql.err.IntegrityError as exc:
            if _is_duplicate_barcode_error(exc):
                return send_json({'errorCode': 'BARCODE_EXISTS', 'error': 'This barcode is already linked to another item in your inventory.'}, 409)
            raise
        return send_json({'ok': True, 'item': serialized})

    if method == 'PATCH' and action in ('share_toggle', 'set_surplus'):
        with transaction(conn):
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT i.*, si.is_shared, si.shared_qty "
                    "FROM inventory i JOIN shared_inventory si ON si.item_id = i.id "
                    "WHERE i.id = %s LIMIT 1 FOR UPDATE",
                    (item_id,),
                )
                locked = cur.fetchone()
                if not locked:
                    return send_json({'errorCode': 'NOT_FOUND', 'error': 'Inventory item not found.'}, 404)
                reserved = get_reserved_qty_for_item(conn, item_id)
                if action == 'share_toggle':
                    enable = bool(body['isShared']) if 'isShared' in body else (not bool(locked['is_shared']))
                    if enable:
                        if int(locked['qty']) <= 0:
                            return send_json({'errorCode': 'CANNOT_SHARE_ZERO', 'error': 'Cannot share an out-of-stock item.'}, 400)
                        cur_shared = int(locked['shared_qty'])
                        cur_qty = int(locked['qty'])
                        cur_min = int(locked['min_level'])
                        s_qty = min(cur_shared, cur_qty) if cur_shared > 0 else ((cur_qty - cur_min) if cur_qty > cur_min else cur_qty)
                        cur.execute('UPDATE shared_inventory SET is_shared = 1, shared_qty = %s WHERE item_id = %s', (s_qty, item_id))
                        add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Enabled Share with Everyone for {locked['name']} ({s_qty} {locked['unit']})", item_id)
                    else:
                        _make_item_private(conn, user, locked)
                else:
                    s_qty = _safe_int(body.get('sharedQty'), -1)
                    publish = bool(body.get('publish'))
                    if s_qty < reserved or s_qty > int(locked['qty']):
                        return send_json({
                            'errorCode': 'INVALID_SURPLUS_QTY',
                            'error': f"Shared quantity must be between {reserved} and {locked['qty']}.",
                        }, 400)
                    is_shared = (s_qty > 0 and publish)
                    cur.execute(
                        'UPDATE shared_inventory SET is_shared = %s, shared_qty = %s WHERE item_id = %s',
                        (1 if is_shared else 0, s_qty, item_id),
                    )
                    if is_shared:
                        add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Shared {s_qty} {locked['unit']} of {locked['name']} with Everyone", item_id)
                    else:
                        cancel_pending_requests_on_private(conn, user, locked)
                        add_activity_log(conn, user.get('cluster_id'), user['id'], user['organization_name'], f"Made {locked['name']} private", item_id)
        return send_json({'ok': True})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported inventory operation.'}, 400)
