import re
from pathlib import Path
from cryptography import x509
from tests.conftest import login_as
import run as app_runner

PHASE1_I18N_KEYS = [
    'inv.scanBtn',
    'inv.fieldBarcode',
    'inv.fieldBarcodePh',
    'inv.fieldBarcodeHint',
    'scan.title',
    'scan.cameraHint',
    'scan.retryCamera',
    'scan.cameraUnavailable',
    'scan.cameraDenied',
    'scan.httpsRequired',
    'scan.manualLabel',
    'scan.manualPh',
    'scan.lookupBtn',
    'scan.usbHint',
    'scan.currentQty',
    'scan.directionLabel',
    'scan.stockIn',
    'scan.stockOut',
    'scan.qtyLabel',
    'scan.reservedHint',
    'scan.applyBtn',
    'scan.scanAnother',
    'scan.unknownTitle',
    'scan.scannedCode',
    'scan.unknownDesc',
    'scan.linkExistingLabel',
    'scan.linkBtn',
    'scan.orLabel',
    'scan.createNewBtn',
    'toast.scanStockIn',
    'toast.scanStockOut',
    'toast.barcodeLinked',
    'err.INVALID_BARCODE',
    'err.BARCODE_EXISTS',
    'err.INSUFFICIENT_STOCK',
    'inv.refreshBtn',
    'toast.inventoryRefreshed',
]

PLACEHOLDER_KEYS = {
    'scan.qtyLabel': {'{unit}'},
    'scan.reservedHint': {'{qty}', '{unit}'},
    'toast.scanStockIn': {'{qty}', '{unit}'},
    'toast.scanStockOut': {'{qty}', '{unit}'},
}


def test_barcode_optional_uniqueness_and_isolation(app, db_conn):
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')
    msme_b = app.test_client()
    csrf_b = login_as(msme_b, 'msme-b')

    # Multiple items with blank/omitted barcode are allowed in the same business (stored as NULL)
    b1 = msme_a.post(
        '/api/inventory?action=create',
        json={'name': 'No Code One', 'barcode': '   ', 'category': 'Packaging', 'unit': 'units', 'qty': 10, 'minLevel': 2, 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    b2 = msme_a.post(
        '/api/inventory?action=create',
        json={'name': 'No Code Two', 'category': 'Packaging', 'unit': 'units', 'qty': 10, 'minLevel': 2, 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert b1.status_code == 201 and b2.status_code == 201
    with db_conn.cursor() as cur:
        cur.execute('SELECT barcode FROM inventory WHERE id IN (%s, %s)', (b1.get_json()['id'], b2.get_json()['id']))
        assert [r['barcode'] for r in cur.fetchall()] == [None, None]

    # Invalid barcodes rejected
    too_long = msme_a.post(
        '/api/inventory?action=create',
        json={'name': 'Too Long', 'barcode': 'X' * 65, 'category': 'Packaging', 'unit': 'units', 'qty': 5, 'minLevel': 1, 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert too_long.status_code == 400 and too_long.get_json()['errorCode'] == 'INVALID_BARCODE'

    ctrl_char = msme_a.post(
        '/api/inventory?action=create',
        json={'name': 'Ctrl', 'barcode': 'ABC\n123', 'category': 'Packaging', 'unit': 'units', 'qty': 5, 'minLevel': 1, 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert ctrl_char.status_code == 400 and ctrl_char.get_json()['errorCode'] == 'INVALID_BARCODE'

    # Create with barcode succeeds for msme-a
    c_a = msme_a.post(
        '/api/inventory?action=create',
        json={'name': 'Barcode Box', 'barcode': ' 8901234567890 ', 'category': 'Packaging', 'unit': 'units', 'qty': 25, 'minLevel': 5, 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert c_a.status_code == 201
    id_a = c_a.get_json()['id']

    # Duplicate barcode in same MSME rejected on create
    dup_a = msme_a.post(
        '/api/inventory?action=create',
        json={'name': 'Dup Box', 'barcode': '8901234567890', 'category': 'Packaging', 'unit': 'units', 'qty': 5, 'minLevel': 1, 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert dup_a.status_code == 409 and dup_a.get_json()['errorCode'] == 'BARCODE_EXISTS'

    # Same barcode in another MSME IS allowed
    c_b = msme_b.post(
        '/api/inventory?action=create',
        json={'name': 'Metro Same Barcode', 'barcode': '8901234567890', 'category': 'Metal Parts', 'unit': 'kg', 'qty': 40, 'minLevel': 10, 'warehouse': 'Store 1'},
        headers={'X-CSRF-Token': csrf_b},
    )
    assert c_b.status_code == 201
    id_b = c_b.get_json()['id']

    # Lookup is strictly scoped to caller's business
    look_a = msme_a.get('/api/inventory?action=lookup_barcode&barcode=8901234567890')
    assert look_a.status_code == 200 and look_a.get_json()['found'] is True
    assert look_a.get_json()['item']['id'] == id_a

    look_b = msme_b.get('/api/inventory?action=lookup_barcode&barcode=8901234567890')
    assert look_b.status_code == 200 and look_b.get_json()['found'] is True
    assert look_b.get_json()['item']['id'] == id_b

    # Edit omitting barcode preserves it; duplicate on edit rejected; clearing sets NULL
    edit_keep = msme_a.put(
        '/api/inventory?action=edit',
        json={'id': id_a, 'name': 'Barcode Box v2', 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert edit_keep.status_code == 200
    assert msme_a.get('/api/inventory?action=lookup_barcode&barcode=8901234567890').get_json()['found'] is True

    edit_dup = msme_a.put(
        '/api/inventory?action=edit',
        json={'id': b1.get_json()['id'], 'name': 'No Code One', 'barcode': '8901234567890', 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert edit_dup.status_code == 409 and edit_dup.get_json()['errorCode'] == 'BARCODE_EXISTS'

    edit_clear = msme_a.put(
        '/api/inventory?action=edit',
        json={'id': id_a, 'name': 'Barcode Box v2', 'barcode': '', 'warehouse': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert edit_clear.status_code == 200
    assert msme_a.get('/api/inventory?action=lookup_barcode&barcode=8901234567890').get_json()['found'] is False


def test_scan_adjust_reserved_and_shared_invariants(app, db_conn):
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')

    # Link barcode to PKG-001 (qty=850, shared=500, reserved=100 from SR-1001)
    link_res = msme_a.patch(
        '/api/inventory?action=link_barcode',
        json={'id': 'PKG-001', 'barcode': 'QR-PKG-001'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert link_res.status_code == 200 and link_res.get_json()['item']['barcode'] == 'QR-PKG-001'

    # Re-linking the same barcode to the same item succeeds
    relink = msme_a.patch(
        '/api/inventory?action=link_barcode',
        json={'id': 'PKG-001', 'barcode': 'QR-PKG-001'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert relink.status_code == 200

    # Invalid qty / float / bool / direction rejected
    for bad in (
        {'id': 'PKG-001', 'direction': 'in', 'qty': 0},
        {'id': 'PKG-001', 'direction': 'in', 'qty': -5},
        {'id': 'PKG-001', 'direction': 'in', 'qty': 1.5},
        {'id': 'PKG-001', 'direction': 'in', 'qty': True},
        {'id': 'PKG-001', 'direction': 'sideways', 'qty': 5},
    ):
        r = msme_a.patch('/api/inventory?action=scan_adjust', json=bad, headers={'X-CSRF-Token': csrf_a})
        assert r.status_code == 400, bad

    # Stock In increases qty without inflating sharedQty
    si = msme_a.patch(
        '/api/inventory?action=scan_adjust',
        json={'id': 'PKG-001', 'direction': 'in', 'qty': 50},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert si.status_code == 200
    item_after_in = si.get_json()['item']
    assert item_after_in['qty'] == 900 and item_after_in['sharedQty'] == 500

    # Stock Out below reserved (100) rejected
    below_res = msme_a.patch(
        '/api/inventory?action=scan_adjust',
        json={'id': 'PKG-001', 'direction': 'out', 'qty': 801},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert below_res.status_code == 400 and below_res.get_json()['errorCode'] == 'BELOW_RESERVED'

    # Stock Out capping shared_qty correctly (900 - 600 = 300; shared clamps 500 -> 300)
    so = msme_a.patch(
        '/api/inventory?action=scan_adjust',
        json={'id': 'PKG-001', 'direction': 'out', 'qty': 600},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert so.status_code == 200
    item_after_out = so.get_json()['item']
    assert item_after_out['qty'] == 300
    assert item_after_out['sharedQty'] == 300
    assert item_after_out['isShared'] is True

    # Stock Out on unreserved shared item to 0 auto-disables is_shared
    c = msme_a.post(
        '/api/inventory?action=create',
        json={'name': 'Zero Out Item', 'barcode': 'ZERO-1', 'category': 'Packaging', 'unit': 'units', 'qty': 10, 'minLevel': 2, 'warehouse': 'Bay A1', 'isShared': True, 'sharedQty': 5},
        headers={'X-CSRF-Token': csrf_a},
    )
    z_id = c.get_json()['id']
    over_out = msme_a.patch(
        '/api/inventory?action=scan_adjust',
        json={'id': z_id, 'direction': 'out', 'qty': 11},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert over_out.status_code == 400 and over_out.get_json()['errorCode'] == 'INSUFFICIENT_STOCK'

    to_zero = msme_a.patch(
        '/api/inventory?action=scan_adjust',
        json={'id': z_id, 'direction': 'out', 'qty': 10},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert to_zero.status_code == 200
    z_item = to_zero.get_json()['item']
    assert z_item['qty'] == 0 and z_item['sharedQty'] == 0 and z_item['isShared'] is False

    # Activity log records scans
    with db_conn.cursor() as cur:
        cur.execute("SELECT action FROM activities WHERE reference = 'PKG-001' ORDER BY timestamp DESC")
        actions = [r['action'] for r in cur.fetchall()]
    assert any('Scanned Stock In (+50' in a for a in actions)
    assert any('Scanned Stock Out (-600' in a for a in actions)


def test_barcode_permissions_cross_msme_and_csrf(app, client):
    # Unauthenticated blocked
    assert client.get('/api/inventory?action=lookup_barcode&barcode=ABC').status_code == 401
    tok = client.get('/api/auth?action=me').get_json()['csrfToken']
    assert client.patch('/api/inventory?action=scan_adjust', json={'id': 'PKG-001', 'direction': 'in', 'qty': 1}, headers={'X-CSRF-Token': tok}).status_code == 401
    assert client.patch('/api/inventory?action=link_barcode', json={'id': 'PKG-001', 'barcode': 'ABC'}, headers={'X-CSRF-Token': tok}).status_code == 401

    # Non-MSME roles blocked
    for uid in ('admin-1', 'coord-1', 'logistics-1', 'wh-1'):
        c = app.test_client()
        csrf = login_as(c, uid)
        assert c.get('/api/inventory?action=lookup_barcode&barcode=ABC').status_code == 403
        assert c.patch('/api/inventory?action=scan_adjust', json={'id': 'PKG-001', 'direction': 'in', 'qty': 1}, headers={'X-CSRF-Token': csrf}).status_code == 403
        assert c.patch('/api/inventory?action=link_barcode', json={'id': 'PKG-001', 'barcode': 'ABC'}, headers={'X-CSRF-Token': csrf}).status_code == 403

    # Missing / wrong CSRF blocked on mutating barcode endpoints
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')
    assert msme_a.patch('/api/inventory?action=scan_adjust', json={'id': 'PKG-001', 'direction': 'in', 'qty': 1}).status_code == 403
    assert msme_a.patch('/api/inventory?action=link_barcode', json={'id': 'PKG-001', 'barcode': 'ABC'}, headers={'X-CSRF-Token': 'bad'}).status_code == 403

    # Cross-MSME link & adjust forbidden; lookup returns found: false
    msme_b = app.test_client()
    csrf_b = login_as(msme_b, 'msme-b')
    assert msme_a.patch('/api/inventory?action=link_barcode', json={'id': 'PKG-001', 'barcode': 'ONLY-A'}, headers={'X-CSRF-Token': csrf_a}).status_code == 200
    assert msme_b.get('/api/inventory?action=lookup_barcode&barcode=ONLY-A').get_json()['found'] is False
    assert msme_b.patch('/api/inventory?action=link_barcode', json={'id': 'PKG-001', 'barcode': 'HIJACK'}, headers={'X-CSRF-Token': csrf_b}).status_code == 403
    assert msme_b.patch('/api/inventory?action=scan_adjust', json={'id': 'PKG-001', 'direction': 'out', 'qty': 1}, headers={'X-CSRF-Token': csrf_b}).status_code == 403

    # Unknown lookup action rejected
    assert msme_a.get('/api/inventory?action=nope').status_code == 400


def test_dev_tls_cert_generation_and_reuse(tmp_path):
    cert_path, key_path, lan_ips = app_runner.ensure_dev_tls_cert(tmp_path, extra_ips=['192.168.1.50'])
    assert cert_path.exists() and key_path.exists()
    assert lan_ips == ['192.168.1.50']

    cert1 = x509.load_pem_x509_certificate(cert_path.read_bytes())
    san1 = cert1.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
    assert 'localhost' in san1.get_values_for_type(x509.DNSName)
    ips1 = {str(ip) for ip in san1.get_values_for_type(x509.IPAddress)}
    assert {'127.0.0.1', '192.168.1.50'}.issubset(ips1)

    # Same IP reuses the existing certificate (same serial number)
    app_runner.ensure_dev_tls_cert(tmp_path, extra_ips=['192.168.1.50'])
    cert2 = x509.load_pem_x509_certificate(cert_path.read_bytes())
    assert cert2.serial_number == cert1.serial_number

    # New LAN IP regenerates the certificate to include it in SANs
    app_runner.ensure_dev_tls_cert(tmp_path, extra_ips=['192.168.1.77'])
    cert3 = x509.load_pem_x509_certificate(cert_path.read_bytes())
    san3 = cert3.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
    ips3 = {str(ip) for ip in san3.get_values_for_type(x509.IPAddress)}
    assert {'127.0.0.1', '192.168.1.77'}.issubset(ips3)


def test_phase1_i18n_keys_present_in_all_13_languages():
    i18n_dir = Path(__file__).resolve().parent.parent / 'frontend' / 'static' / 'js' / 'i18n'
    locale_files = sorted(f for f in i18n_dir.glob('*.js') if f.name != 'index.js')
    assert len(locale_files) == 13

    for f in locale_files:
        text = f.read_text(encoding='utf-8')
        for key in PHASE1_I18N_KEYS:
            m = re.search(rf"'{re.escape(key)}'\s*:\s*'((?:\\'|[^'])*)'", text)
            assert m, f'Missing key {key} in {f.name}'
            val = m.group(1)
            assert val.strip(), f'Empty value for {key} in {f.name}'
            if key in PLACEHOLDER_KEYS:
                for ph in PLACEHOLDER_KEYS[key]:
                    assert ph in val, f'Missing placeholder {ph} for {key} in {f.name}'
