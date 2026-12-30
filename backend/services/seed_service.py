import json
from backend.utils.security import hash_password


SEED_USERS = [
    {
        'id': 'admin-1', 'name': 'Vikram Sharma', 'email': 'admin@udyamsetu-demo.in',
        'password': 'UdyamAdmin$2026', 'role_id': 'admin', 'org_id': 'admin-org',
        'organization_name': 'UdyamSetu Platform Administration', 'short_name': 'Platform Admin',
        'category': 'Platform Administration', 'location': 'Hyderabad', 'phone': '+91 40 2300 9001',
        'initials': 'VS', 'avatar_class': '', 'cluster_id': None, 'assigned_warehouse_id': None,
        'account_status': 'active', 'preferred_lang': 'en',
    },
    {
        'id': 'msme-a', 'name': 'Ravi Kumar', 'email': 'ravi.kumar@apexpack-demo.in',
        'password': 'ApexPack@9849', 'role_id': 'msme', 'org_id': 'msme-a',
        'organization_name': 'Apex Packaging Industries', 'short_name': 'Apex Packaging',
        'category': 'Packaging & Corrugation', 'location': 'Hyderabad', 'phone': '+91 98490 11204',
        'initials': 'RK', 'avatar_class': '', 'cluster_id': 'CL-TG-01', 'assigned_warehouse_id': None,
        'account_status': 'active', 'preferred_lang': 'en',
    },
    {
        'id': 'msme-b', 'name': 'Sana Fatima', 'email': 'sana.fatima@metrocomp-demo.in',
        'password': 'MetroComp#4431', 'role_id': 'msme', 'org_id': 'msme-b',
        'organization_name': 'Metro Components', 'short_name': 'Metro Components',
        'category': 'Precision Metal & Components', 'location': 'Secunderabad', 'phone': '+91 98481 44310',
        'initials': 'SF', 'avatar_class': 'avatar-teal', 'cluster_id': 'CL-TG-01', 'assigned_warehouse_id': None,
        'account_status': 'active', 'preferred_lang': 'en',
    },
    {
        'id': 'msme-c', 'name': 'Anil Reddy', 'email': 'anil.reddy@greenfield-demo.in',
        'password': 'GreenMfg$7742', 'role_id': 'msme', 'org_id': 'msme-c',
        'organization_name': 'Greenfield Manufacturing', 'short_name': 'Greenfield Mfg',
        'category': 'Polymer & Plastics', 'location': 'Medchal', 'phone': '+91 90001 77420',
        'initials': 'AR', 'avatar_class': 'avatar-blue', 'cluster_id': 'CL-TG-01', 'assigned_warehouse_id': None,
        'account_status': 'active', 'preferred_lang': 'en',
    },
    {
        'id': 'coord-1', 'name': 'Meera Nair', 'email': 'meera.nair@telanganacluster-demo.org',
        'password': 'ClusterMgr@6700', 'role_id': 'cluster_manager', 'org_id': 'coord-1',
        'organization_name': 'Cluster Office – Telangana MSME Cluster', 'short_name': 'Cluster Office',
        'category': 'Cluster Governance', 'location': 'Hyderabad', 'phone': '+91 40 2345 6700',
        'initials': 'MN', 'avatar_class': 'avatar-sky', 'cluster_id': 'CL-TG-01', 'assigned_warehouse_id': None,
        'account_status': 'active', 'preferred_lang': 'en',
    },
    {
        'id': 'logistics-1', 'name': 'Karthik Rao', 'email': 'dispatch@primelogistics-demo.in',
        'password': 'PrimeLogi#6621', 'role_id': 'logistics', 'org_id': 'logistics-1',
        'organization_name': 'Prime Logistics Services', 'short_name': 'Prime Logistics',
        'category': 'Cluster Freight & Fleet', 'location': 'Hyderabad', 'phone': '+91 99850 66219',
        'initials': 'KR', 'avatar_class': 'avatar-teal', 'cluster_id': 'CL-TG-01', 'assigned_warehouse_id': None,
        'account_status': 'active', 'preferred_lang': 'en',
    },
    {
        'id': 'wh-1', 'name': 'Suresh Babu', 'email': 'warehouse.apex@udyamsetu-demo.in',
        'password': 'WhApex@2010', 'role_id': 'warehouse_manager', 'org_id': 'WH-201',
        'organization_name': 'Apex Annex Dry Storage Bay', 'short_name': 'Apex Annex Bay',
        'category': 'Warehouse Operations', 'location': 'Hyderabad (Nacharam IDA)', 'phone': '+91 98492 20110',
        'initials': 'SB', 'avatar_class': 'avatar-blue', 'cluster_id': 'CL-TG-01', 'assigned_warehouse_id': 'WH-201',
        'account_status': 'active', 'preferred_lang': 'en',
    },
    {
        'id': 'wh-2', 'name': 'Deepak Verma', 'email': 'warehouse.metro@udyamsetu-demo.in',
        'password': 'WhMetro#2020', 'role_id': 'warehouse_manager', 'org_id': 'WH-202',
        'organization_name': 'Metro Covered Pallet Yard', 'short_name': 'Metro Pallet Yard',
        'category': 'Warehouse Operations', 'location': 'Secunderabad (Moula Ali)', 'phone': '+91 98485 20220',
        'initials': 'DV', 'avatar_class': 'avatar-sky', 'cluster_id': 'CL-TG-01', 'assigned_warehouse_id': 'WH-202',
        'account_status': 'active', 'preferred_lang': 'en',
    },
]


def seed_database(conn):
    with conn.cursor() as cur:
        try:
            cur.execute('SET FOREIGN_KEY_CHECKS = 0')
            for tbl in (
                'login_attempts', 'password_reset_tokens', 'email_verification_tokens',
                'id_sequences', 'sessions', 'documents', 'activities', 'notifications',
                'procurement_groups', 'procurement_requirements',
                'deliveries', 'transport_offers', 'stock_requests',
                'shared_inventory', 'inventory', 'warehouse_requests',
                'warehouses', 'logistics_partners', 'msmes', 'users', 'clusters', 'roles'
            ):
                cur.execute(f'DELETE FROM `{tbl}`')
            cur.execute('SET FOREIGN_KEY_CHECKS = 1')

            roles = [
                ('admin', 'Admin', 'Platform administrator managing users, MSMEs, logistics partners, warehouses, and reports'),
                ('msme', 'MSME Owner', 'MSME owner managing company inventory, stock sharing, requests, and logistics'),
                ('cluster_manager', 'Cluster Manager', 'Cluster manager overseeing assigned cluster MSMEs and collaboration'),
                ('logistics', 'Logistics Partner', 'Logistics partner managing fleet vehicles, capacity, and assigned deliveries'),
                ('warehouse_manager', 'Warehouse Manager', 'Warehouse manager overseeing assigned facilities, capacity, and requests'),
            ]
            cur.executemany('INSERT INTO roles (id, name, description) VALUES (%s, %s, %s)', roles)

            cur.execute(
                'INSERT INTO clusters (id, name, region) VALUES (%s, %s, %s)',
                ('CL-TG-01', 'Telangana MSME Cluster', 'Hyderabad – Secunderabad – Medchal'),
            )

            for u in SEED_USERS:
                pw_hash = hash_password(u['password'])
                cur.execute(
                    "INSERT INTO users (id, name, email, password_hash, role_id, org_id, organization_name, short_name, "
                    "category, location, phone, initials, avatar_class, cluster_id, assigned_warehouse_id, "
                    "account_status, email_verified, preferred_lang, lang_customized) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 1, %s, 0)",
                    (
                        u['id'], u['name'], u['email'], pw_hash, u['role_id'], u['org_id'],
                        u['organization_name'], u['short_name'], u['category'], u['location'],
                        u['phone'], u['initials'], u['avatar_class'], u['cluster_id'],
                        u['assigned_warehouse_id'], u['account_status'], u['preferred_lang'],
                    ),
                )

            msmes = [
                ('msme-a', 'msme-a', 'CL-TG-01', 'Apex Packaging Industries', 'Apex Packaging', 'Packaging & Corrugation', 'Hyderabad', 'ravi.kumar@apexpack-demo.in | +91 98490 11204', 'Active Member', 1, 'all', json.dumps(['PKG-001', 'PKG-002']), 0, 'all'),
                ('msme-b', 'msme-b', 'CL-TG-01', 'Metro Components', 'Metro Components', 'Precision Metal & Components', 'Secunderabad', 'sana.fatima@metrocomp-demo.in | +91 98481 44310', 'Active Member', 1, 'all', json.dumps(['STL-001', 'STL-002']), 0, 'all'),
                ('msme-c', 'msme-c', 'CL-TG-01', 'Greenfield Manufacturing', 'Greenfield Mfg', 'Polymer & Plastics', 'Medchal', 'anil.reddy@greenfield-demo.in | +91 90001 77420', 'Active Member', 1, 'all', json.dumps(['PLS-001', 'PLS-002']), 0, 'all'),
            ]
            cur.executemany(
                "INSERT INTO msmes (id, owner_user_id, cluster_id, business_name, short_name, category, location, contact, "
                "participating_status, in_primary_cluster, sharing_mode, selected_item_ids_json, hide_qty, visibility) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
                msmes,
            )

            cur.execute(
                "INSERT INTO logistics_partners (id, user_id, cluster_id, company_name, short_name, location, contact, verified_status) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                ('logistics-1', 'logistics-1', 'CL-TG-01', 'Prime Logistics Services', 'Prime Logistics', 'Hyderabad', 'dispatch@primelogistics-demo.in | +91 99850 66219', 'Verified Carrier'),
            )

            cur.executemany(
                "INSERT INTO warehouses (id, name, owner_msme_id, manager_user_id, cluster_id, location, total_capacity, "
                "available_capacity, unit, storage_type, available_from, available_to, price, status) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
                [
                    ('WH-201', 'Apex Annex Dry Storage Bay', 'msme-a', 'wh-1', 'CL-TG-01', 'Hyderabad (Nacharam IDA)', 2400, 1600, 'sq ft', 'Dry', '2026-12-10', '2027-03-31', 'INR 18 / sq ft / month', 'Available'),
                    ('WH-202', 'Metro Covered Pallet Yard', 'msme-b', 'wh-2', 'CL-TG-01', 'Secunderabad (Moula Ali)', 120, 75, 'pallets', 'Open yard', '2026-12-12', '2027-02-28', 'Contact for price', 'Available'),
                ],
            )

            cur.execute(
                "INSERT INTO warehouse_requests (id, warehouse_id, requester_msme_id, needed_capacity, from_date, to_date, notes, status, created_at) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
                ('WR-401', 'WH-201', 'msme-c', 400, '2026-12-15', '2027-01-31', 'Overflow palletized polymer bags during year-end order cycle.', 'Pending', '2026-12-09 16:05'),
            )

            inv_rows = [
                ('PKG-001', 'msme-a', 'Packaging Material', 'Heavy-duty 5-ply corrugated export cartons suitable for industrial components.', 'Packaging', 850, 'units', 200, 'Apex Bay A1, Hyderabad', 'WH-201', 1, 500),
                ('PKG-002', 'msme-a', 'Kraft Liner Rolls (180 GSM)', 'Virgin kraft paper liner rolls (180 GSM, 1200mm width) for corrugation.', 'Raw Material', 42, 'rolls', 15, 'Apex Bay A2, Hyderabad', 'WH-201', 1, 12),
                ('PKG-003', 'msme-a', 'BOPP Packing Tape (72mm)', 'High-tack transparent BOPP industrial carton sealing tape.', 'Consumables', 320, 'rolls', 100, 'Apex Bay A1, Hyderabad', 'WH-201', 0, 0),
                ('PKG-004', 'msme-a', 'Industrial Starch Adhesive', 'Corrugation grade modified starch bonding powder.', 'Chemicals', 45, 'kg', 80, 'Apex Chemical Store, Hyderabad', 'WH-201', 0, 0),
                ('PKG-005', 'msme-a', 'Wooden Shipping Pallets', 'Heat-treated 4-way standard EUR industrial pallets.', 'Logistics Gear', 110, 'units', 40, 'Apex Yard, Hyderabad', 'WH-201', 0, 0),
                ('PKG-006', 'msme-a', 'Stretch Film Wrap (500mm)', '23-micron machine-grade LLDPE pallet stretch wrap rolls.', 'Packaging', 0, 'rolls', 30, 'Apex Bay A1, Hyderabad', 'WH-201', 0, 0),
                ('PKG-007', 'msme-a', 'Die-Cut Partition Inserts', 'Custom slotted corrugated carton divider inserts.', 'Packaging', 640, 'units', 250, 'Apex Bay A2, Hyderabad', 'WH-201', 0, 0),
                ('PKG-008', 'msme-a', 'Strapping Clips (12mm)', 'Galvanized serrated steel seals for PP strapping.', 'Fasteners', 18, 'boxes', 25, 'Apex Bay A1, Hyderabad', 'WH-201', 0, 0),
                ('STL-001', 'msme-b', 'Steel Components', 'Precision stamped CRCA steel reinforcement brackets (2mm gauge).', 'Metal Parts', 450, 'kg', 150, 'Metro Store 2, Secunderabad', 'WH-202', 1, 200),
                ('STL-002', 'msme-b', 'M8 Hex Flange Bolts', 'SS304 stainless steel M8x25 serrated hex flange bolts.', 'Fasteners', 1800, 'units', 500, 'Metro Bin B4, Secunderabad', 'WH-202', 1, 400),
                ('STL-003', 'msme-b', 'CNC Coolant Concentrate', 'Water-soluble semi-synthetic machining coolant fluid.', 'Chemicals', 35, 'liters', 60, 'Metro Store 1, Secunderabad', 'WH-202', 0, 0),
                ('STL-004', 'msme-b', 'Aluminum Extrusion Bars', '6063-T5 anodized aluminum structural bar stock.', 'Raw Material', 290, 'kg', 100, 'Metro Store 2, Secunderabad', 'WH-202', 0, 0),
                ('STL-005', 'msme-b', 'Carbide Turning Inserts', 'CNMG 120408 coated carbide CNC turning inserts.', 'Tooling', 0, 'packs', 20, 'Metro Tool Crib, Secunderabad', 'WH-202', 0, 0),
                ('STL-006', 'msme-b', 'Galvanized Sheet Coils', 'GP 1.2mm zinc-coated industrial sheet coils.', 'Raw Material', 520, 'kg', 200, 'Metro Store 1, Secunderabad', 'WH-202', 0, 0),
                ('STL-007', 'msme-b', 'Anti-Rust VCI Bags', 'Volatile corrosion inhibitor poly bags for machined parts.', 'Packaging', 95, 'packs', 120, 'Metro Dispatch, Secunderabad', 'WH-202', 0, 0),
                ('STL-008', 'msme-b', 'Industrial Cutting Oil', 'Neat sulfur-free machining oil for precision lathes.', 'Consumables', 140, 'liters', 50, 'Metro Store 1, Secunderabad', 'WH-202', 0, 0),
                ('PLS-001', 'msme-c', 'Plastic Raw Material', 'Blow-molding grade virgin HDPE granules (natural white).', 'Polymers', 620, 'kg', 180, 'Greenfield Shed C, Medchal', None, 1, 300),
                ('PLS-002', 'msme-c', 'PP Homopolymer Pellets', 'Injection-molding grade polypropylene resin pellets (MFI 12).', 'Polymers', 410, 'kg', 150, 'Greenfield Shed C, Medchal', None, 1, 100),
                ('PLS-003', 'msme-c', 'Masterbatch Blue Pigment', 'High-dispersion phthalocyanine blue polymer color masterbatch.', 'Chemicals', 24, 'kg', 40, 'Greenfield Lab Store, Medchal', None, 0, 0),
                ('PLS-004', 'msme-c', 'Heavy-Duty Poly Liners', 'Moisture-barrier 100-micron LDPE drum liner bags.', 'Packaging', 380, 'units', 120, 'Greenfield Shed A, Medchal', None, 0, 0),
                ('PLS-005', 'msme-c', 'Injection Mold Release Spray', 'Silicone-free dry aerosol mold release agent.', 'Consumables', 0, 'cans', 24, 'Greenfield Shed B, Medchal', None, 0, 0),
                ('PLS-006', 'msme-c', 'Recycled LDPE Regrind', 'Washed and pelletized post-industrial LDPE film regrind.', 'Polymers', 540, 'kg', 200, 'Greenfield Shed C, Medchal', None, 0, 0),
                ('PLS-007', 'msme-c', 'Molded Crate Separators', 'Rigid PP interlocking partition grids for transport crates.', 'Packaging', 260, 'units', 100, 'Greenfield Shed A, Medchal', None, 0, 0),
                ('PLS-008', 'msme-c', 'Hydraulic Fluid ISO 46', 'Anti-wear hydraulic oil for injection molding presses.', 'Consumables', 55, 'liters', 70, 'Greenfield Maintenance, Medchal', None, 0, 0),
            ]
            cur.executemany(
                "INSERT INTO inventory (id, owner_msme_id, name, description, category, qty, unit, min_level, warehouse_location, warehouse_id) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
                [r[:10] for r in inv_rows],
            )
            cur.executemany(
                "INSERT INTO shared_inventory (item_id, owner_msme_id, is_shared, shared_qty, visibility) "
                "VALUES (%s, %s, %s, %s, %s)",
                [(r[0], r[1], r[10], r[11], 'everyone') for r in inv_rows],
            )
            cur.executemany(
                "UPDATE inventory SET barcode = %s WHERE id = %s AND owner_msme_id = %s AND barcode IS NULL",
                [
                    ('UDYAM-PKG-001', 'PKG-001', 'msme-a'),
                    ('UDYAM-PKG-002', 'PKG-002', 'msme-a'),
                    ('UDYAM-PKG-003', 'PKG-003', 'msme-a'),
                    ('UDYAM-PKG-004', 'PKG-004', 'msme-a'),
                    ('UDYAM-STL-001', 'STL-001', 'msme-b'),
                    ('UDYAM-PLS-001', 'PLS-001', 'msme-c'),
                ],
            )

            cur.executemany(
                "INSERT INTO stock_requests (id, requester_msme_id, provider_msme_id, item_id, product_name, qty, unit, "
                "required_date, pickup_location, message, status, reject_reason, linked_transport_id, history_json, created_at) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
                [
                    (
                        'SR-1001', 'msme-b', 'msme-a', 'PKG-001', 'Packaging Material', 100, 'units', '2026-12-15',
                        'Apex Bay A1, Hyderabad', 'Needed for upcoming export dispatch batch of brackets.',
                        'Approved', '', 'TB-3001',
                        json.dumps([
                            {'status': 'Pending', 'at': '2026-12-08 10:15', 'by': 'Metro Components', 'note': 'Stock request submitted'},
                            {'status': 'Approved', 'at': '2026-12-08 14:20', 'by': 'Apex Packaging Industries', 'note': 'Surplus quantity reserved'},
                        ]),
                        '2026-12-08 10:15',
                    ),
                    (
                        'SR-1002', 'msme-a', 'msme-c', 'PLS-001', 'Plastic Raw Material', 80, 'kg', '2026-12-16',
                        'Greenfield Shed C, Medchal', 'For moisture-barrier inner lining trial run.',
                        'Pending', '', None,
                        json.dumps([
                            {'status': 'Pending', 'at': '2026-12-09 11:30', 'by': 'Apex Packaging Industries', 'note': 'Stock request submitted'},
                        ]),
                        '2026-12-09 11:30',
                    ),
                    (
                        'SR-1003', 'msme-c', 'msme-b', 'STL-001', 'Steel Components', 50, 'kg', '2026-12-06',
                        'Metro Store 2, Secunderabad', 'Bracket reinforcement plates for conveyor frames.',
                        'Completed', '', 'TB-3002',
                        json.dumps([
                            {'status': 'Pending', 'at': '2026-12-04 09:00', 'by': 'Greenfield Manufacturing', 'note': 'Stock request submitted'},
                            {'status': 'Approved', 'at': '2026-12-04 11:10', 'by': 'Metro Components', 'note': 'Approved and reserved'},
                            {'status': 'Ready for Pickup', 'at': '2026-12-05 08:30', 'by': 'Prime Logistics Services', 'note': 'Vehicle scheduled for dock pickup'},
                            {'status': 'In Transit', 'at': '2026-12-05 11:00', 'by': 'Prime Logistics Services', 'note': 'Dispatched from Secunderabad'},
                            {'status': 'Completed', 'at': '2026-12-05 15:40', 'by': 'Prime Logistics Services', 'note': 'Delivered to Medchal shed; inventories updated'},
                        ]),
                        '2026-12-04 09:00',
                    ),
                ],
            )

            cur.executemany(
                "INSERT INTO transport_offers (id, provider_id, vehicle_type, vehicle_number, route, capacity, unit, schedule_note, availability_status) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
                [
                    ('OFF-01', 'logistics-1', 'Tata Ace (1.5 Ton Mini Truck)', 'TS-09-UC-4412', 'Hyderabad — Secunderabad — Medchal', 1500, 'kg', 'Daily morning & afternoon cluster shuttle', 'Available'),
                    ('OFF-02', 'logistics-1', 'Eicher Pro 14ft Closed Body (4 Ton)', 'TS-08-UA-8891', 'Nacharam — Jeedimetla — Medchal', 4000, 'kg', 'Shared multi-MSME load pooling available', 'Available'),
                    ('OFF-03', 'logistics-1', 'Ashok Leyland Dost Refrigerated (2 Ton)', 'TS-07-UB-2190', 'Hyderabad Industrial Corridor', 2000, 'kg', 'Temperature-controlled scheduled runs', 'Available'),
                ],
            )

            cur.executemany(
                "INSERT INTO deliveries (id, provider_id, requester_msme_id, offer_id, vehicle_type, pickup, destination, "
                "total_capacity, used_capacity, unit, scheduled_date, status, is_shared_pool, linked_request_id, notes, participants_json, history_json) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
                [
                    (
                        'TB-3001', 'logistics-1', 'msme-b', 'OFF-01', 'Tata Ace (1.5 Ton Mini Truck)',
                        'Apex Bay A1, Hyderabad', 'Metro Store 2, Secunderabad', 1500, 450, 'kg', '2026-12-14',
                        'Accepted', 1, 'SR-1001',
                        'Pickup 100 units of Packaging Material; space open for co-loading along Secunderabad route.',
                        json.dumps([{'msmeId': 'msme-b', 'loadQty': 450, 'note': 'Packaging Material (SR-1001)'}]),
                        json.dumps([
                            {'status': 'Requested', 'at': '2026-12-08 15:00', 'by': 'Metro Components'},
                            {'status': 'Accepted', 'at': '2026-12-08 17:10', 'by': 'Prime Logistics Services'},
                        ]),
                    ),
                    (
                        'TB-3002', 'logistics-1', 'msme-c', 'OFF-02', 'Eicher Pro 14ft Closed Body (4 Ton)',
                        'Metro Store 2, Secunderabad', 'Greenfield Shed C, Medchal', 4000, 1200, 'kg', '2026-12-05',
                        'Delivered', 0, 'SR-1003',
                        'Steel Components delivery completed.',
                        json.dumps([{'msmeId': 'msme-c', 'loadQty': 1200, 'note': 'Steel Components (SR-1003)'}]),
                        json.dumps([
                            {'status': 'Requested', 'at': '2026-12-04 12:00', 'by': 'Greenfield Manufacturing'},
                            {'status': 'Accepted', 'at': '2026-12-04 13:00', 'by': 'Prime Logistics Services'},
                            {'status': 'Scheduled', 'at': '2026-12-05 08:30', 'by': 'Prime Logistics Services'},
                            {'status': 'Picked Up', 'at': '2026-12-05 10:15', 'by': 'Prime Logistics Services'},
                            {'status': 'In Transit', 'at': '2026-12-05 11:00', 'by': 'Prime Logistics Services'},
                            {'status': 'Delivered', 'at': '2026-12-05 15:40', 'by': 'Prime Logistics Services'},
                        ]),
                    ),
                ],
            )

            cur.executemany(
                "INSERT INTO procurement_requirements (id, material, qty, unit, msme_id, expected_date, status, group_id) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                [
                    ('PR-501', 'HDPE Granules (Blow Molding Grade)', 600, 'kg', 'msme-c', '2026-12-22', 'Open', None),
                    ('PR-502', 'HDPE Granules', 400, 'kg', 'msme-a', '2026-12-24', 'Open', None),
                    ('PR-503', 'M8 Stainless Hex Bolts', 2500, 'units', 'msme-b', '2026-12-28', 'Open', None),
                ],
            )

            cur.executemany(
                "INSERT INTO notifications (id, to_user_id, `type`, `text`, `timestamp`, is_read, link_screen, link_id) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                [
                    ('N-01', 'msme-c', 'inventory_request', 'New stock request SR-1002 submitted by Apex Packaging: Plastic Raw Material (80 kg).', '2026-12-09 11:30', 0, 'stock-requests', 'SR-1002'),
                    ('N-02', 'wh-1', 'warehouse', 'Greenfield Manufacturing requested 400 sq ft at Apex Annex Dry Storage Bay (WR-401).', '2026-12-09 16:05', 0, 'warehouses', 'WR-401'),
                    ('N-03', 'msme-b', 'request_accepted', 'Apex Packaging approved SR-1001 for 100 units of Packaging Material.', '2026-12-08 14:20', 0, 'stock-requests', 'SR-1001'),
                    ('N-04', 'msme-b', 'transport', 'Prime Logistics accepted booking TB-3001 (Hyderabad to Secunderabad).', '2026-12-08 17:10', 1, 'logistics', 'TB-3001'),
                    ('N-05', 'msme-c', 'delivery', 'Shipment TB-3002 (SR-1003 Steel Components, 50 kg) marked Delivered.', '2026-12-05 15:40', 1, 'inventory', 'SR-1003'),
                    ('N-06', 'logistics-1', 'transport', 'Shared pool booking TB-3001 scheduled for 2026-12-14 (Hyderabad to Secunderabad).', '2026-12-08 17:10', 0, 'logistics', 'TB-3001'),
                    ('N-07', 'admin-1', 'system', 'UdyamSetu cluster ledger initialized with 3 MSMEs, 2 warehouses, and 1 verified logistics carrier.', '2026-12-09 16:10', 0, 'dashboard', ''),
                ],
            )

            cur.executemany(
                "INSERT INTO activities (id, cluster_id, actor_user_id, actor, action, reference, `timestamp`) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s)",
                [
                    ('ACT-06', 'CL-TG-01', 'msme-c', 'Greenfield Manufacturing', 'Requested 400 sq ft at Apex Annex Dry Storage Bay', 'WR-401', '2026-12-09 16:05'),
                    ('ACT-05', 'CL-TG-01', 'msme-a', 'Apex Packaging Industries', 'Submitted stock request for 80 kg Plastic Raw Material', 'SR-1002', '2026-12-09 11:30'),
                    ('ACT-04', 'CL-TG-01', 'logistics-1', 'Prime Logistics Services', 'Accepted transport booking Hyderabad -> Secunderabad', 'TB-3001', '2026-12-08 17:10'),
                    ('ACT-03', 'CL-TG-01', 'msme-a', 'Apex Packaging Industries', 'Approved stock request for 100 units Packaging Material', 'SR-1001', '2026-12-08 14:20'),
                    ('ACT-02', 'CL-TG-01', 'logistics-1', 'Prime Logistics Services', 'Delivered 50 kg Steel Components to Greenfield Mfg', 'SR-1003', '2026-12-05 15:40'),
                    ('ACT-01', 'CL-TG-01', 'msme-c', 'Greenfield Manufacturing', 'Enabled Share with Everyone for 300 kg Plastic Raw Material', 'PLS-001', '2026-12-04 09:00'),
                ],
            )

            conn.commit()
        except Exception:
            conn.rollback()
            raise
