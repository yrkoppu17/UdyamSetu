from flask import Blueprint, g
from backend.utils.db import get_db
from backend.utils.helpers import format_user_payload, role_display_label, safe_json_loads, send_json
from backend.utils.security import require_auth

bootstrap_bp = Blueprint('bootstrap', __name__, url_prefix='/api/bootstrap')


def _map_inventory_row(row: dict, reserved_map: dict) -> dict:
    reserved = reserved_map.get(row['id'], 0)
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


@bootstrap_bp.route('', methods=['GET'])
@bootstrap_bp.route('/', methods=['GET'])
@require_auth()
def get_bootstrap():
    conn = get_db()
    user = g.current_user
    role = user['role_id']
    org_id = user['org_id']
    cluster_id = user.get('cluster_id')
    assigned_wh_id = user.get('assigned_warehouse_id')

    with conn.cursor() as cur:
        # 1. Organization directory (never exposes password_hash)
        cur.execute('SELECT * FROM msmes')
        msme_rows = cur.fetchall()

        dir_users = {}
        for m in msme_rows:
            dir_users[m['id']] = {
                'id': m['id'],
                'role': 'msme',
                'roleLabel': 'MSME Owner',
                'businessId': m['id'],
                'businessName': m['business_name'],
                'shortName': m['short_name'],
                'ownerName': '',
                'category': m['category'],
                'location': m['location'],
                'contact': m['contact'],
                'clusterId': m['cluster_id'],
                'participatingStatus': m['participating_status'],
                'inPrimaryCluster': bool(m['in_primary_cluster']),
                'sharingPreferences': {
                    'mode': m['sharing_mode'],
                    'selectedItemIds': safe_json_loads(m.get('selected_item_ids_json'), []),
                    'hideQty': bool(m['hide_qty']),
                    'visibility': m['visibility'],
                },
            }

        cur.execute(
            'SELECT id, name, role_id, org_id, organization_name, short_name, category, '
            'location, email, phone, initials, avatar_class, cluster_id, assigned_warehouse_id, account_status '
            'FROM users'
        )
        all_safe_users = cur.fetchall()

        for su in all_safe_users:
            su_org = su['org_id']
            if su_org in dir_users and su['role_id'] == 'msme':
                dir_users[su_org]['ownerName'] = su['name']
                dir_users[su_org]['initials'] = su['initials']
                dir_users[su_org]['avatarClass'] = su['avatar_class'] or ''
            elif su_org not in dir_users:
                dir_users[su_org] = {
                    'id': su_org,
                    'userId': su['id'],
                    'role': su['role_id'],
                    'roleLabel': role_display_label(su['role_id']),
                    'businessId': su_org,
                    'businessName': su['organization_name'],
                    'shortName': su['short_name'],
                    'ownerName': su['name'],
                    'initials': su['initials'],
                    'avatarClass': su['avatar_class'] or '',
                    'category': su['category'] or '',
                    'location': su['location'] or '',
                    'contact': f"{su['email']} | {su['phone']}" if su.get('phone') else su['email'],
                    'clusterId': su['cluster_id'],
                    'participatingStatus': 'Active Member' if su['account_status'] == 'active' else 'Inactive',
                    'inPrimaryCluster': su['cluster_id'] == 'CL-TG-01',
                    'sharingPreferences': {'mode': 'all', 'selectedItemIds': [], 'hideQty': False, 'visibility': 'all'},
                }

        # 2. Reserved stock per item
        cur.execute(
            "SELECT item_id, COALESCE(SUM(qty), 0) AS res_qty "
            "FROM stock_requests WHERE status IN ('Approved', 'Ready for Pickup', 'In Transit') "
            "GROUP BY item_id"
        )
        reserved_map = {r['item_id']: int(r['res_qty']) for r in cur.fetchall()}

        # 3. Own / authorized Inventory (enforced directly in SQL by role + Python RBAC)
        my_inventory = []
        base_inv_select = (
            "SELECT i.*, si.is_shared, si.shared_qty, si.visibility AS share_visibility, m.cluster_id AS owner_cluster_id "
            "FROM inventory i JOIN shared_inventory si ON si.item_id = i.id JOIN msmes m ON m.id = i.owner_msme_id "
        )
        if role == 'admin':
            cur.execute(base_inv_select + "ORDER BY i.created_at DESC, i.id ASC")
            my_inventory = [_map_inventory_row(r, reserved_map) for r in cur.fetchall()]
        elif role == 'cluster_manager' and cluster_id:
            cur.execute(base_inv_select + "WHERE m.cluster_id = %s ORDER BY i.created_at DESC, i.id ASC", (cluster_id,))
            my_inventory = [_map_inventory_row(r, reserved_map) for r in cur.fetchall()]
        elif role == 'msme':
            cur.execute(base_inv_select + "WHERE i.owner_msme_id = %s ORDER BY i.created_at DESC, i.id ASC", (org_id,))
            my_inventory = [_map_inventory_row(r, reserved_map) for r in cur.fetchall()]
        elif role == 'warehouse_manager' and assigned_wh_id:
            cur.execute(base_inv_select + "WHERE i.warehouse_id = %s ORDER BY i.created_at DESC, i.id ASC", (assigned_wh_id,))
            my_inventory = [_map_inventory_row(r, reserved_map) for r in cur.fetchall()]

        # 4. Shared Marketplace (SQL enforces is_shared = 1 AND shared_qty > 0 ONLY)
        marketplace = []
        if role in ('admin', 'msme', 'cluster_manager'):
            cur.execute(
                base_inv_select +
                "WHERE si.is_shared = 1 AND si.shared_qty > 0 "
                "ORDER BY i.created_at DESC, i.id ASC"
            )
            shared_rows = cur.fetchall()
            viewer_in_primary = (cluster_id == 'CL-TG-01')
            for row in shared_rows:
                item = _map_inventory_row(row, reserved_map)
                owner_prefs = (dir_users.get(row['owner_msme_id']) or {}).get(
                    'sharingPreferences',
                    {'mode': 'all', 'selectedItemIds': [], 'hideQty': False, 'visibility': 'all'},
                )
                if owner_prefs['mode'] == 'selected' and item['id'] not in owner_prefs['selectedItemIds']:
                    continue
                if role == 'msme' and owner_prefs['visibility'] == 'cluster' and not viewer_in_primary:
                    continue
                if role == 'cluster_manager' and row['owner_cluster_id'] != cluster_id:
                    continue
                if owner_prefs.get('hideQty') and row['owner_msme_id'] != org_id and role != 'admin':
                    item['qtyHidden'] = True
                marketplace.append(item)

        # 5. Stock Requests (strictly role-scoped)
        cur.execute(
            "SELECT sr.*, mo.cluster_id AS req_cluster, mp.cluster_id AS prov_cluster, i.warehouse_id AS item_wh "
            "FROM stock_requests sr "
            "JOIN msmes mo ON mo.id = sr.requester_msme_id "
            "JOIN msmes mp ON mp.id = sr.provider_msme_id "
            "JOIN inventory i ON i.id = sr.item_id "
            "ORDER BY sr.created_at DESC, sr.id DESC"
        )
        stock_requests = []
        for sr in cur.fetchall():
            include = (
                role == 'admin'
                or (role == 'cluster_manager' and (sr['req_cluster'] == cluster_id or sr['prov_cluster'] == cluster_id))
                or (role == 'msme' and (sr['requester_msme_id'] == org_id or sr['provider_msme_id'] == org_id))
                or (role == 'warehouse_manager' and assigned_wh_id and sr['item_wh'] == assigned_wh_id)
            )
            if include:
                stock_requests.append({
                    'id': sr['id'],
                    'requesterId': sr['requester_msme_id'],
                    'providerId': sr['provider_msme_id'],
                    'itemId': sr['item_id'],
                    'product': sr['product_name'],
                    'qty': int(sr['qty']),
                    'unit': sr['unit'],
                    'requiredDate': sr['required_date'],
                    'pickupLocation': sr['pickup_location'],
                    'message': sr.get('message') or '',
                    'status': sr['status'],
                    'rejectReason': sr.get('reject_reason') or '',
                    'createdAt': sr['created_at'],
                    'linkedTransportId': sr['linked_transport_id'],
                    'history': safe_json_loads(sr.get('history_json'), []),
                })

        # 6. Warehouses & Warehouse Requests
        cur.execute('SELECT * FROM warehouses ORDER BY id ASC')
        wh_rows = cur.fetchall()
        warehouses = []
        assigned_wh_ids = []
        for w in wh_rows:
            is_mine = (w['manager_user_id'] == user['id'] or w['id'] == assigned_wh_id)
            if is_mine:
                assigned_wh_ids.append(w['id'])
            include = (
                role in ('admin', 'msme')
                or (role == 'cluster_manager' and w['cluster_id'] == cluster_id)
                or (role == 'warehouse_manager' and is_mine)
            )
            if include:
                warehouses.append({
                    'id': w['id'],
                    'name': w['name'],
                    'ownerId': w['owner_msme_id'],
                    'managerId': w['manager_user_id'],
                    'clusterId': w['cluster_id'],
                    'location': w['location'],
                    'totalCapacity': int(w['total_capacity']),
                    'availableCapacity': int(w['available_capacity']),
                    'unit': w['unit'],
                    'storageType': w['storage_type'],
                    'availableFrom': w['available_from'],
                    'availableTo': w['available_to'],
                    'price': w['price'],
                    'status': w['status'],
                })

        cur.execute(
            "SELECT wr.*, w.owner_msme_id, w.manager_user_id, w.cluster_id "
            "FROM warehouse_requests wr JOIN warehouses w ON w.id = wr.warehouse_id "
            "ORDER BY wr.created_at DESC, wr.id DESC"
        )
        warehouse_requests = []
        for wr in cur.fetchall():
            include = (
                role == 'admin'
                or (role == 'cluster_manager' and wr['cluster_id'] == cluster_id)
                or (role == 'msme' and (wr['requester_msme_id'] == org_id or wr['owner_msme_id'] == org_id))
                or (role == 'warehouse_manager' and wr['warehouse_id'] in assigned_wh_ids)
            )
            if include:
                warehouse_requests.append({
                    'id': wr['id'],
                    'spaceId': wr['warehouse_id'],
                    'requesterId': wr['requester_msme_id'],
                    'neededCapacity': int(wr['needed_capacity']),
                    'fromDate': wr['from_date'],
                    'toDate': wr['to_date'],
                    'notes': wr.get('notes') or '',
                    'status': wr['status'],
                    'createdAt': wr['created_at'],
                })

        # 7. Logistics Offers & Deliveries
        cur.execute(
            'SELECT o.*, lp.cluster_id FROM transport_offers o '
            'JOIN logistics_partners lp ON lp.id = o.provider_id ORDER BY o.id ASC'
        )
        transport_offers = [
            {
                'id': o['id'],
                'providerId': o['provider_id'],
                'vehicleType': o['vehicle_type'],
                'vehicleNumber': o['vehicle_number'],
                'route': o['route'],
                'capacity': int(o['capacity']),
                'unit': o['unit'],
                'scheduleNote': o.get('schedule_note') or '',
                'availabilityStatus': o['availability_status'],
            }
            for o in cur.fetchall()
            if role in ('admin', 'msme')
            or (role == 'cluster_manager' and o['cluster_id'] == cluster_id)
            or (role == 'logistics' and o['provider_id'] == org_id)
        ]

        cur.execute(
            'SELECT d.*, lp.cluster_id FROM deliveries d '
            'JOIN logistics_partners lp ON lp.id = d.provider_id ORDER BY d.scheduled_date DESC, d.id DESC'
        )
        transport_bookings = []
        for d in cur.fetchall():
            participants = safe_json_loads(d.get('participants_json'), [])
            is_participant = any((p.get('msmeId') == org_id) for p in participants)
            include = (
                role == 'admin'
                or (role == 'cluster_manager' and d['cluster_id'] == cluster_id)
                or (role == 'logistics' and d['provider_id'] == org_id)
                or (role == 'msme' and (d['requester_msme_id'] == org_id or is_participant or bool(d['is_shared_pool'])))
            )
            if include:
                transport_bookings.append({
                    'id': d['id'],
                    'providerId': d['provider_id'],
                    'requesterId': d['requester_msme_id'],
                    'offerId': d['offer_id'],
                    'vehicleType': d['vehicle_type'],
                    'pickup': d['pickup'],
                    'destination': d['destination'],
                    'totalCapacity': int(d['total_capacity']),
                    'usedCapacity': int(d['used_capacity']),
                    'unit': d['unit'],
                    'date': d['scheduled_date'],
                    'status': d['status'],
                    'isSharedPool': bool(d['is_shared_pool']),
                    'linkedRequestId': d['linked_request_id'],
                    'notes': d.get('notes') or '',
                    'participants': participants,
                    'history': safe_json_loads(d.get('history_json'), []),
                })

        # 8. Procurement Requirements & Groups
        proc_reqs = []
        proc_groups = []
        if role in ('admin', 'msme', 'cluster_manager'):
            cur.execute(
                'SELECT pr.*, m.cluster_id FROM procurement_requirements pr '
                'JOIN msmes m ON m.id = pr.msme_id ORDER BY pr.id DESC'
            )
            for pr in cur.fetchall():
                if role == 'cluster_manager' and pr['cluster_id'] != cluster_id:
                    continue
                proc_reqs.append({
                    'id': pr['id'],
                    'material': pr['material'],
                    'qty': int(pr['qty']),
                    'unit': pr['unit'],
                    'msmeId': pr['msme_id'],
                    'expectedDate': pr['expected_date'],
                    'status': pr['status'],
                    'groupId': pr['group_id'],
                })

            cur.execute('SELECT * FROM procurement_groups ORDER BY id DESC')
            proc_groups = [
                {
                    'id': pg['id'],
                    'materialKey': pg['material_key'],
                    'displayMaterial': pg['display_material'],
                    'memberIds': safe_json_loads(pg.get('member_ids_json'), []),
                    'requirementIds': safe_json_loads(pg.get('requirement_ids_json'), []),
                }
                for pg in cur.fetchall()
            ]

        # 9. Notifications (strictly per user)
        cur.execute(
            'SELECT * FROM notifications WHERE to_user_id = %s ORDER BY `timestamp` DESC, id DESC',
            (user['id'],),
        )
        notifications = [
            {
                'id': n['id'],
                'toUserId': n['to_user_id'],
                'type': n['type'],
                'text': n['text'],
                'timestamp': n['timestamp'],
                'read': bool(n['is_read']),
                'linkScreen': n['link_screen'],
                'linkId': n['link_id'],
            }
            for n in cur.fetchall()
        ]

        # 10. Activities (role & cluster scoped)
        cur.execute('SELECT * FROM activities ORDER BY `timestamp` DESC, id DESC LIMIT 40')
        activities = []
        for a in cur.fetchall():
            ref = str(a.get('reference') or '')
            if role == 'cluster_manager' and a['cluster_id'] != cluster_id:
                continue
            if role == 'logistics' and a['actor_user_id'] != user['id'] and not ref.upper().startswith('TB-'):
                continue
            if role == 'warehouse_manager' and a['actor_user_id'] != user['id'] and not ref.upper().startswith(('WR-', 'WH-')):
                continue
            activities.append({
                'id': a['id'],
                'timestamp': a['timestamp'],
                'actor': a['actor'],
                'action': a['action'],
                'reference': ref,
            })

        # 11. Documents (permitted parties only)
        cur.execute('SELECT * FROM documents ORDER BY issue_date DESC, id DESC')
        documents = []
        for dr in cur.fetchall():
            doc = safe_json_loads(dr.get('payload_json'), None)
            if not isinstance(doc, dict):
                continue
            parties = doc.get('allowedParties') or []
            doc_type = dr['doc_type']
            scope_role = dr['scope_role']
            if role == 'admin':
                can = True
            elif role == 'cluster_manager':
                can = scope_role in ('coordinator', 'cluster_manager') or doc_type == 'BUSINESS_REPORT'
            elif role == 'logistics':
                can = doc_type in ('TRANSPORT_BOOKING', 'TRANSPORT_DELIVERY', 'BUSINESS_REPORT') and org_id in parties
            elif role == 'warehouse_manager':
                can = (doc_type == 'WH_ALLOCATION' and user['id'] in parties) or org_id in parties
            else:
                can = org_id in parties
            if can:
                documents.append(doc)

        # 12. Admin & Cluster Manager user lists
        managed_users = []
        if role in ('admin', 'cluster_manager'):
            for au in all_safe_users:
                if role == 'cluster_manager' and (au['role_id'] != 'msme' or au['cluster_id'] != cluster_id):
                    continue
                managed_users.append({
                    'id': au['id'],
                    'name': au['name'],
                    'email': au['email'],
                    'role': au['role_id'],
                    'roleLabel': role_display_label(au['role_id']),
                    'orgId': au['org_id'],
                    'organizationName': au['organization_name'],
                    'location': au['location'],
                    'phone': au['phone'],
                    'clusterId': au['cluster_id'],
                    'assignedWarehouseId': au['assigned_warehouse_id'],
                    'accountStatus': au['account_status'],
                })

        cur.execute('SELECT * FROM clusters ORDER BY id ASC')
        clusters = cur.fetchall()
        cur.execute('SELECT * FROM logistics_partners ORDER BY id ASC')
        logistics_partners = cur.fetchall()

        cur.execute('SELECT COUNT(*) AS total_inv FROM inventory')
        total_inv_items = int(cur.fetchone()['total_inv'])
        cur.execute('SELECT COUNT(*) AS total_shared FROM shared_inventory WHERE is_shared = 1 AND shared_qty > 0')
        total_shared_items = int(cur.fetchone()['total_shared'])

        stats = {
            'totalUsers': len(all_safe_users),
            'activeUsers': sum(1 for x in all_safe_users if x['account_status'] == 'active'),
            'totalMsmes': len(msme_rows),
            'totalLogisticsPartners': len(logistics_partners),
            'totalWarehouses': len(wh_rows),
            'totalInventoryItems': total_inv_items,
            'totalSharedItems': total_shared_items,
        }

    return send_json({
        'currentUser': format_user_payload(user),
        'directory': list(dir_users.values()),
        'inventory': my_inventory,
        'marketplace': marketplace,
        'stockRequests': stock_requests,
        'warehouses': warehouses,
        'warehouseRequests': warehouse_requests,
        'transportOffers': transport_offers,
        'transportBookings': transport_bookings,
        'procurementRequirements': proc_reqs,
        'procurementGroups': proc_groups,
        'notifications': notifications,
        'activities': activities,
        'documents': documents,
        'managedUsers': managed_users,
        'clusters': clusters,
        'logisticsPartners': logistics_partners,
        'stats': stats,
    })
