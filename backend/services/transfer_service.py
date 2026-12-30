import json
from backend.utils.helpers import add_activity_log, next_prefixed_id, now_stamp, push_user_notification, safe_json_loads


def get_reserved_qty_for_item(conn, item_id: str) -> int:
    with conn.cursor() as cur:
        cur.execute(
            "SELECT COALESCE(SUM(qty), 0) AS q FROM stock_requests "
            "WHERE item_id = %s AND status IN ('Approved', 'Ready for Pickup', 'In Transit')",
            (item_id,),
        )
        row = cur.fetchone()
    return int(row['q']) if row else 0


def get_available_surplus_for_item(conn, item_row: dict) -> int:
    if not item_row.get('is_shared') or int(item_row.get('shared_qty') or 0) <= 0:
        return 0
    reserved = get_reserved_qty_for_item(conn, item_row['id'])
    return max(0, int(item_row['shared_qty']) - reserved)


def complete_stock_transfer(conn, req: dict):
    qty = int(req['qty'])
    with conn.cursor() as cur:
        cur.execute(
            "SELECT i.*, si.shared_qty FROM inventory i "
            "JOIN shared_inventory si ON si.item_id = i.id WHERE i.id = %s FOR UPDATE",
            (req['item_id'],),
        )
        provider_item = cur.fetchone()

        if provider_item:
            new_qty = max(0, int(provider_item['qty']) - qty)
            new_shared = max(0, min(new_qty, int(provider_item['shared_qty']) - qty))
            is_shared = 1 if new_shared > 0 else 0
            cur.execute("UPDATE inventory SET qty = %s WHERE id = %s", (new_qty, provider_item['id']))
            cur.execute(
                "UPDATE shared_inventory SET shared_qty = %s, is_shared = %s WHERE item_id = %s",
                (new_shared, is_shared, provider_item['id']),
            )

        cur.execute("SELECT short_name, location FROM msmes WHERE id = %s", (req['requester_msme_id'],))
        req_msme = cur.fetchone()

        cur.execute(
            "SELECT id, qty FROM inventory "
            "WHERE owner_msme_id = %s AND LOWER(TRIM(name)) = LOWER(TRIM(%s)) LIMIT 1 FOR UPDATE",
            (req['requester_msme_id'], req['product_name']),
        )
        existing = cur.fetchone()
        if existing:
            cur.execute(
                "UPDATE inventory SET qty = %s WHERE id = %s",
                (int(existing['qty']) + qty, existing['id']),
            )
        else:
            cat = provider_item['category'] if provider_item else 'Shared Material'
            alpha = ''.join(ch for ch in cat[:3] if ch.isalpha()).upper()
            prefix = alpha or 'TRN'
            new_item_id = next_prefixed_id(conn, 'inventory', f"{prefix}-", 100)
            min_lvl = max(10, int(round(qty * 0.25)))
            req_short = req_msme['short_name'] if req_msme else 'Receiving'
            req_loc = req_msme['location'] if req_msme else ''
            wh_loc = f"{req_short} Store, {req_loc}"
            desc = provider_item.get('description') if provider_item else ''
            cur.execute(
                "INSERT INTO inventory (id, owner_msme_id, name, description, category, qty, unit, min_level, warehouse_location, warehouse_id) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, NULL)",
                (new_item_id, req['requester_msme_id'], req['product_name'], desc or '', cat, qty, req['unit'], min_lvl, wh_loc),
            )
            cur.execute(
                "INSERT INTO shared_inventory (item_id, owner_msme_id, is_shared, shared_qty, visibility) "
                "VALUES (%s, %s, 0, 0, %s)",
                (new_item_id, req['requester_msme_id'], 'everyone'),
            )

        cur.execute("SELECT business_name, cluster_id FROM msmes WHERE id = %s", (req['provider_msme_id'],))
        prov_msme = cur.fetchone()

    req_short_label = req_msme['short_name'] if req_msme else 'Requester'
    prov_cluster = prov_msme['cluster_id'] if prov_msme else None
    prov_name = prov_msme['business_name'] if prov_msme else 'Provider'

    add_activity_log(
        conn,
        prov_cluster,
        req['provider_msme_id'],
        prov_name,
        f"Completed delivery of {qty} {req['unit']} {req['product_name']} to {req_short_label}",
        req['id'],
    )
    push_user_notification(
        conn,
        req['requester_msme_id'],
        'delivery',
        f"{req['id']}: {qty} {req['unit']} of {req['product_name']} completed and added to your inventory.",
        'inventory',
        req['id'],
    )
    push_user_notification(
        conn,
        req['provider_msme_id'],
        'delivery',
        f"{req['id']}: {qty} {req['unit']} of {req['product_name']} completed and deducted from your inventory.",
        'inventory',
        req['id'],
    )


def cancel_pending_requests_on_private(conn, user: dict, item: dict):
    with conn.cursor() as cur:
        cur.execute(
            "SELECT * FROM stock_requests WHERE item_id = %s AND status = 'Pending'",
            (item['id'],),
        )
        pending_rows = cur.fetchall()
        for req_row in pending_rows:
            hist = safe_json_loads(req_row.get('history_json'), [])
            hist.append({
                'status': 'Cancelled',
                'at': now_stamp(),
                'by': user['organization_name'],
                'note': 'Listing switched to Private by owner',
            })
            cur.execute(
                "UPDATE stock_requests SET status = 'Cancelled', "
                "reject_reason = 'Listing switched to Private by owner', history_json = %s WHERE id = %s",
                (json.dumps(hist), req_row['id']),
            )
            push_user_notification(
                conn,
                req_row['requester_msme_id'],
                'inventory_request',
                f"{req_row['id']}: {item['name']} was set to Private by {user['organization_name']}; pending request cancelled.",
                'stock-requests',
                req_row['id'],
            )
