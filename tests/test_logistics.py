from tests.conftest import login_as


def test_booking_rejects_invalid_and_unavailable_vehicle(app):
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')

    # Missing offerId -> 400
    missing = msme_a.post(
        '/api/logistics?action=book',
        json={'offerId': '', 'pickup': 'A', 'destination': 'B', 'loadQty': 100, 'date': '2026-12-30'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert missing.status_code == 400
    assert missing.get_json()['errorCode'] == 'INVALID_VEHICLE'

    # Unknown offerId -> 404 (must NOT fall back to logistics-1)
    bad = msme_a.post(
        '/api/logistics?action=book',
        json={'offerId': 'OFF-DOES-NOT-EXIST', 'pickup': 'A', 'destination': 'B', 'loadQty': 100, 'date': '2026-12-30'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert bad.status_code == 404
    assert bad.get_json()['errorCode'] == 'INVALID_VEHICLE'

    # Unavailable vehicle rejected
    lp = app.test_client()
    csrf_lp = login_as(lp, 'logistics-1')
    lp.patch('/api/logistics?action=offer_update', json={'id': 'OFF-03', 'availabilityStatus': 'Maintenance'}, headers={'X-CSRF-Token': csrf_lp})

    maint = msme_a.post(
        '/api/logistics?action=book',
        json={'offerId': 'OFF-03', 'pickup': 'A', 'destination': 'B', 'loadQty': 100, 'date': '2026-12-30'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert maint.status_code == 400
    assert maint.get_json()['errorCode'] == 'VEHICLE_UNAVAILABLE'


def test_booking_validates_linked_request_and_capacity(app):
    msme_a = app.test_client()
    csrf_a = login_as(msme_a, 'msme-a')

    # Foreign approved request SR-1001 belongs to msme-b
    foreign = msme_a.post(
        '/api/logistics?action=book',
        json={'offerId': 'OFF-01', 'pickup': 'A', 'destination': 'B', 'loadQty': 200, 'date': '2026-12-30', 'linkedRequestId': 'SR-1001'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert foreign.status_code == 400
    assert foreign.get_json()['errorCode'] == 'INVALID_LINKED_REQUEST'

    # Overload rejected (OFF-01 capacity is 1500)
    over = msme_a.post(
        '/api/logistics?action=book',
        json={'offerId': 'OFF-01', 'pickup': 'A', 'destination': 'B', 'loadQty': 1600, 'date': '2026-12-30'},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert over.status_code == 400
    assert over.get_json()['errorCode'] == 'LOAD_EXCEEDS_CAPACITY'

    # Valid booking succeeds and binds offer_id / provider_id
    ok = msme_a.post(
        '/api/logistics?action=book',
        json={'offerId': 'OFF-02', 'pickup': 'Apex Bay A1', 'destination': 'Medchal', 'loadQty': 500, 'date': '2026-12-30', 'isSharedPool': True},
        headers={'X-CSRF-Token': csrf_a},
    )
    assert ok.status_code == 201
    tb_id = ok.get_json()['id']

    # Shared pool join works once, duplicate rejected
    msme_c = app.test_client()
    csrf_c = login_as(msme_c, 'msme-c')
    j1 = msme_c.post('/api/logistics?action=join', json={'bookingId': tb_id, 'loadQty': 300, 'note': 'Polymer bags'}, headers={'X-CSRF-Token': csrf_c})
    assert j1.status_code == 200
    j2 = msme_c.post('/api/logistics?action=join', json={'bookingId': tb_id, 'loadQty': 100, 'note': 'Again'}, headers={'X-CSRF-Token': csrf_c})
    assert j2.status_code == 409

    # Cannot delete vehicle with active booking
    lp = app.test_client()
    csrf_lp = login_as(lp, 'logistics-1')
    del_veh = lp.delete('/api/logistics?action=offer_delete&id=OFF-02', json={'id': 'OFF-02'}, headers={'X-CSRF-Token': csrf_lp})
    assert del_veh.status_code == 409
    assert del_veh.get_json()['errorCode'] == 'VEHICLE_HAS_ACTIVE_BOOKINGS'


def test_delivery_status_transitions_complete_linked_stock_request(app):
    lp = app.test_client()
    csrf_lp = login_as(lp, 'logistics-1')

    # TB-3001 starts at Accepted and is linked to SR-1001 (100 units PKG-001 from msme-a to msme-b)
    # Invalid jump Accepted -> Delivered must fail
    bad_jump = lp.patch('/api/logistics?action=status', json={'bookingId': 'TB-3001', 'status': 'Delivered'}, headers={'X-CSRF-Token': csrf_lp})
    assert bad_jump.status_code == 400

    for st in ('Scheduled', 'Picked Up', 'In Transit', 'Delivered'):
        res = lp.patch('/api/logistics?action=status', json={'bookingId': 'TB-3001', 'status': st}, headers={'X-CSRF-Token': csrf_lp})
        assert res.status_code == 200

    msme_a = app.test_client()
    login_as(msme_a, 'msme-a')
    pkg = next(i for i in msme_a.get('/api/bootstrap').get_json()['inventory'] if i['id'] == 'PKG-001')
    assert pkg['qty'] == 750  # 850 - 100
