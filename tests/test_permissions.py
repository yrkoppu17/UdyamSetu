from tests.conftest import get_seed_credentials, login_as


def test_unauthenticated_access_blocked(client):
    assert client.get('/api/bootstrap').status_code == 401
    token = client.get('/api/auth?action=me').get_json()['csrfToken']
    assert client.post('/api/inventory?action=create', json={'name': 'X'}, headers={'X-CSRF-Token': token}).status_code == 401
    assert client.post('/api/logistics?action=book', json={}, headers={'X-CSRF-Token': token}).status_code == 401


def test_role_permissions_enforced(app):
    # MSME cannot call admin or logistics-only endpoints
    msme = app.test_client()
    csrf = login_as(msme, 'msme-a')
    assert msme.patch('/api/admin?action=toggle_status', json={'userId': 'msme-b'}, headers={'X-CSRF-Token': csrf}).status_code == 403
    assert msme.post('/api/logistics?action=offer_create', json={'vehicleType': 'Truck', 'route': 'A-B', 'capacity': 1000}, headers={'X-CSRF-Token': csrf}).status_code == 403
    assert msme.patch('/api/logistics?action=status', json={'bookingId': 'TB-3001', 'status': 'Scheduled'}, headers={'X-CSRF-Token': csrf}).status_code == 403

    # Logistics cannot manage inventory or stock requests
    lp = app.test_client()
    csrf_lp = login_as(lp, 'logistics-1')
    assert lp.post('/api/inventory?action=create', json={'name': 'Hack'}, headers={'X-CSRF-Token': csrf_lp}).status_code == 403
    assert lp.post('/api/stock-requests?action=create', json={'itemId': 'PKG-001'}, headers={'X-CSRF-Token': csrf_lp}).status_code == 403

    # Cluster Manager cannot toggle account status, reset seed, or create admin user
    cm = app.test_client()
    csrf_cm = login_as(cm, 'coord-1')
    assert cm.patch('/api/admin?action=toggle_status', json={'userId': 'msme-a'}, headers={'X-CSRF-Token': csrf_cm}).status_code == 403
    assert cm.post('/api/admin?action=reset_seed', json={}, headers={'X-CSRF-Token': csrf_cm}).status_code == 403
    assert cm.post(
        '/api/admin?action=create_user',
        json={'name': 'Bad', 'email': 'bad@test.in', 'password': 'Password1!', 'role': 'admin', 'organizationName': 'BadOrg'},
        headers={'X-CSRF-Token': csrf_cm},
    ).status_code == 403


def test_cross_msme_isolation_and_private_stock(app):
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')

    # Private item STL-003 owned by msme-b must not appear in msme-a marketplace
    boot_a = msme_a.get('/api/bootstrap').get_json()
    market_ids = {i['id'] for i in boot_a['marketplace']}
    assert 'STL-003' not in market_ids
    assert 'STL-001' in market_ids

    # msme-a cannot modify or delete msme-b's item
    assert msme_a.patch('/api/inventory?action=adjust', json={'id': 'STL-001', 'qty': 0}, headers={'X-CSRF-Token': csrf_a}).status_code == 403
    assert msme_a.delete('/api/inventory?action=delete&id=STL-003', json={'id': 'STL-003'}, headers={'X-CSRF-Token': csrf_a}).status_code == 403

    # msme-a cannot approve or reject incoming request SR-1002 (provider is msme-c)
    assert msme_a.patch('/api/stock-requests?action=approve', json={'requestId': 'SR-1002'}, headers={'X-CSRF-Token': csrf_a}).status_code == 403
    assert msme_a.patch('/api/stock-requests?action=reject', json={'requestId': 'SR-1002'}, headers={'X-CSRF-Token': csrf_a}).status_code == 403


def test_documents_overwrite_and_party_spoofing_blocked(app):
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')

    # Cannot save arbitrary STOCK_TRANSFER doc
    res1 = msme_a.post(
        '/api/documents?action=save',
        json={'document': {'id': 'DOC-STC-SR-1001', 'docNumber': 'FAKE', 'type': 'STOCK_TRANSFER', 'allowedParties': ['msme-a', 'admin-org']}},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert res1.status_code == 403

    # Cannot overwrite another user's report
    res2 = msme_a.post(
        '/api/documents?action=save',
        json={'document': {'id': 'DOC-INV-msme-b', 'docNumber': 'FAKE', 'type': 'INVENTORY_REPORT', 'allowedParties': ['msme-a']}},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert res2.status_code == 403

    # Saving own report works and server forces allowedParties = [org_id]
    res3 = msme_a.post(
        '/api/documents?action=save',
        json={'document': {'id': 'DOC-INV-msme-a', 'docNumber': 'US-INV-MSME-A', 'type': 'INVENTORY_REPORT', 'allowedParties': ['msme-a', 'msme-b']}},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert res3.status_code == 200
    msme_b = app.test_client()
    login_as(msme_b, 'msme-b')
    b_docs = {d['id'] for d in msme_b.get('/api/bootstrap').get_json()['documents']}
    assert 'DOC-INV-msme-a' not in b_docs


def test_admin_deactivate_revokes_session_and_validates_fk(app):
    msme_c = app.test_client()
    login_as(msme_c, 'msme-c')
    assert msme_c.get('/api/bootstrap').status_code == 200

    admin = app.test_client()
    csrf_adm = login_as(admin, 'admin-1')

    # Invalid assigned warehouse rejected cleanly (400, not 500)
    bad_wh = admin.post(
        '/api/admin?action=create_user',
        json={
            'name': 'Bad WH', 'email': 'badwh@test.in', 'password': 'Password123!',
            'role': 'warehouse_manager', 'organizationName': 'Bad WH Org', 'assignedWarehouseId': 'WH-9999',
        },
        headers={'X-CSRF-Token': csrf_adm},
    )
    assert bad_wh.status_code == 400
    assert bad_wh.get_json()['errorCode'] == 'INVALID_WAREHOUSE'

    # Invalid cluster_msme_status rejected
    bad_st = admin.patch(
        '/api/admin?action=cluster_msme_status',
        json={'msmeId': 'msme-c', 'status': 'HackedStatus'},
        headers={'X-CSRF-Token': csrf_adm},
    )
    assert bad_st.status_code == 400

    # Deactivating msme-c revokes its session and blocks login
    deact = admin.patch('/api/admin?action=toggle_status', json={'userId': 'msme-c'}, headers={'X-CSRF-Token': csrf_adm})
    assert deact.status_code == 200
    assert msme_c.get('/api/bootstrap').status_code == 401

    email_c, pw_c = get_seed_credentials('msme-c')
    tok = msme_c.get('/api/auth?action=me').get_json()['csrfToken']
    blocked = msme_c.post('/api/auth?action=login', json={'email': email_c, 'password': pw_c}, headers={'X-CSRF-Token': tok})
    assert blocked.status_code == 403
