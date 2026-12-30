from tests.conftest import login_as


def test_inventory_crud_share_and_invalid_adjust(app):
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')

    # Create private item
    created = msme_a.post(
        '/api/inventory?action=create',
        json={'name': 'Test Kraft Box', 'category': 'Packaging', 'unit': 'units', 'qty': 100, 'minLevel': 20, 'warehouse': 'Apex Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert created.status_code == 201
    item_id = created.get_json()['id']

    # Private item not visible in msme-b marketplace
    msme_b = app.test_client()
    login_as(msme_b, 'msme-b')
    assert item_id not in {i['id'] for i in msme_b.get('/api/bootstrap').get_json()['marketplace']}

    # Invalid adjust quantity returns 400 instead of silently resetting to 0
    bad_adj = msme_a.patch('/api/inventory?action=adjust', json={'id': item_id, 'qty': 'not-a-number'}, headers={'X-CSRF-Token': csrf_a})
    assert bad_adj.status_code == 400
    inv_row = next(i for i in msme_a.get('/api/bootstrap').get_json()['inventory'] if i['id'] == item_id)
    assert inv_row['qty'] == 100

    # Share item -> visible to msme-b
    share_on = msme_a.patch('/api/inventory?action=share_toggle', json={'id': item_id, 'isShared': True}, headers={'X-CSRF-Token': csrf_a})
    assert share_on.status_code == 200
    assert item_id in {i['id'] for i in msme_b.get('/api/bootstrap').get_json()['marketplace']}

    # Cannot reduce PKG-001 below reserved 100 (SR-1001 is Approved for 100)
    below = msme_a.patch('/api/inventory?action=adjust', json={'id': 'PKG-001', 'qty': 50}, headers={'X-CSRF-Token': csrf_a})
    assert below.status_code == 400
    assert below.get_json()['errorCode'] == 'BELOW_RESERVED'

    # Cannot delete PKG-001 while active stock request exists
    del_active = msme_a.delete('/api/inventory?action=delete&id=PKG-001', json={'id': 'PKG-001'}, headers={'X-CSRF-Token': csrf_a})
    assert del_active.status_code == 409

    # Delete unused item succeeds
    del_ok = msme_a.delete(f'/api/inventory?action=delete&id={item_id}', json={'id': item_id}, headers={'X-CSRF-Token': csrf_a})
    assert del_ok.status_code == 200


def test_stock_request_lifecycle_and_transfer(app):
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')
    msme_b = app.test_client()
    csrf_b = login_as(msme_b, 'msme-b')

    # Own item request rejected
    own = msme_a.post(
        '/api/stock-requests?action=create',
        json={'itemId': 'PKG-001', 'qty': 10, 'requiredDate': '2026-12-30', 'pickupLocation': 'Bay A1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert own.status_code == 400

    # Private item request rejected
    priv = msme_a.post(
        '/api/stock-requests?action=create',
        json={'itemId': 'STL-003', 'qty': 5, 'requiredDate': '2026-12-30', 'pickupLocation': 'Store 1'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert priv.status_code == 403

    # Create valid request for STL-002 (owned by msme-b, qty 1800, shared 400)
    req_res = msme_a.post(
        '/api/stock-requests?action=create',
        json={'itemId': 'STL-002', 'qty': 50, 'requiredDate': '2026-12-30', 'pickupLocation': 'Metro Bin B4'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert req_res.status_code == 201
    sr_id = req_res.get_json()['id']

    # Duplicate pending request rejected
    dup = msme_a.post(
        '/api/stock-requests?action=create',
        json={'itemId': 'STL-002', 'qty': 10, 'requiredDate': '2026-12-30', 'pickupLocation': 'Metro Bin B4'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert dup.status_code == 409

    # Approve and advance to Completed
    assert msme_b.patch('/api/stock-requests?action=approve', json={'requestId': sr_id}, headers={'X-CSRF-Token': csrf_b}).status_code == 200
    assert msme_b.patch('/api/stock-requests?action=advance', json={'requestId': sr_id}, headers={'X-CSRF-Token': csrf_b}).get_json()['status'] == 'Ready for Pickup'
    assert msme_b.patch('/api/stock-requests?action=advance', json={'requestId': sr_id}, headers={'X-CSRF-Token': csrf_b}).get_json()['status'] == 'In Transit'
    assert msme_b.patch('/api/stock-requests?action=advance', json={'requestId': sr_id}, headers={'X-CSRF-Token': csrf_b}).get_json()['status'] == 'Completed'

    # Provider stock decreased by 50 (1800 -> 1750); requester received 50
    b_item = next(i for i in msme_b.get('/api/bootstrap').get_json()['inventory'] if i['id'] == 'STL-002')
    assert b_item['qty'] == 1750
    a_items = [i for i in msme_a.get('/api/bootstrap').get_json()['inventory'] if i['name'] == 'M8 Hex Flange Bolts']
    assert len(a_items) == 1 and a_items[0]['qty'] == 50


def test_making_item_private_cancels_pending_requests(app):
    msme_c = app.test_client()
    csrf_c = login_as(msme_c, 'msme-c')
    # SR-1002 is Pending on PLS-001 (owned by msme-c)
    res = msme_c.patch('/api/inventory?action=share_toggle', json={'id': 'PLS-001', 'isShared': False}, headers={'X-CSRF-Token': csrf_c})
    assert res.status_code == 200
    sr = next(r for r in msme_c.get('/api/bootstrap').get_json()['stockRequests'] if r['id'] == 'SR-1002')
    assert sr['status'] == 'Cancelled'
