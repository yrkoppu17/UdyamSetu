from datetime import datetime, timedelta
from tests.conftest import extract_token_from_email, get_seed_credentials, login_as
from backend.utils.security import hash_token


def test_csrf_required_on_mutating_api(client):
    email, password = get_seed_credentials('msme-a')
    # Missing token -> 403
    res = client.post('/api/auth?action=login', json={'email': email, 'password': password})
    assert res.status_code == 403
    assert res.get_json()['errorCode'] == 'CSRF_INVALID'

    # Wrong token -> 403
    client.get('/api/auth?action=me')
    res = client.post(
        '/api/auth?action=login',
        json={'email': email, 'password': password},
        headers={'X-CSRF-Token': 'wrong-token'},
    )
    assert res.status_code == 403
    assert res.get_json()['errorCode'] == 'CSRF_INVALID'


def test_login_logout_and_csrf_rotation(client, csrf_token):
    email, password = get_seed_credentials('msme-a')
    res = client.post(
        '/api/auth?action=login',
        json={'email': email, 'password': password},
        headers={'X-CSRF-Token': csrf_token},
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data['user']['id'] == 'msme-a'
    new_csrf = data['csrfToken']
    assert new_csrf and new_csrf != csrf_token

    # Old CSRF token rejected after session rotation
    res_old = client.post('/api/auth?action=logout', headers={'X-CSRF-Token': csrf_token})
    assert res_old.status_code == 403

    res_out = client.post('/api/auth?action=logout', headers={'X-CSRF-Token': new_csrf})
    assert res_out.status_code == 200
    assert client.get('/api/auth?action=me').get_json()['user'] is None


def test_failed_login_rate_limiting(client, csrf_token):
    email, password = get_seed_credentials('msme-a')
    for _ in range(5):
        res = client.post(
            '/api/auth?action=login',
            json={'email': email, 'password': 'WrongPassword!'},
            headers={'X-CSRF-Token': csrf_token},
        )
        assert res.status_code == 401

    # 6th attempt blocked even with correct password
    blocked = client.post(
        '/api/auth?action=login',
        json={'email': email, 'password': password},
        headers={'X-CSRF-Token': csrf_token},
    )
    assert blocked.status_code == 429
    assert blocked.get_json()['errorCode'] == 'TOO_MANY_ATTEMPTS'
    assert 'Retry-After' in blocked.headers


def test_register_requires_smtp_when_unconfigured(client, csrf_token, db_conn):
    res = client.post(
        '/api/auth?action=register',
        json={
            'businessName': 'Test Works',
            'ownerName': 'Test Owner',
            'email': 'newmsme@example.test',
            'phone': '+91 90000 00000',
            'category': 'Packaging',
            'location': 'Hyderabad',
            'password': 'StrongPassword1!',
            'confirmPassword': 'StrongPassword1!',
        },
        headers={'X-CSRF-Token': csrf_token},
    )
    assert res.status_code == 503
    assert res.get_json()['errorCode'] == 'EMAIL_NOT_CONFIGURED'

    with db_conn.cursor() as cur:
        cur.execute("SELECT id FROM users WHERE email = %s", ('newmsme@example.test',))
        assert cur.fetchone() is None


def test_register_email_verification_single_use_and_expiry(client, csrf_token, smtp_outbox, db_conn):
    res = client.post(
        '/api/auth?action=register',
        json={
            'businessName': 'Verified Works',
            'ownerName': 'Asha Rao',
            'email': 'asha@verified.test',
            'phone': '+91 90000 11111',
            'category': 'Packaging',
            'location': 'Hyderabad',
            'password': 'StrongPassword1!',
            'confirmPassword': 'StrongPassword1!',
        },
        headers={'X-CSRF-Token': csrf_token},
    )
    assert res.status_code == 201
    assert res.get_json()['verificationRequired'] is True
    assert len(smtp_outbox) == 1
    first_token = extract_token_from_email(smtp_outbox[0]['body'])

    # Login blocked until verified
    login_res = client.post(
        '/api/auth?action=login',
        json={'email': 'asha@verified.test', 'password': 'StrongPassword1!'},
        headers={'X-CSRF-Token': csrf_token},
    )
    assert login_res.status_code == 403
    assert login_res.get_json()['errorCode'] == 'EMAIL_NOT_VERIFIED'

    # Expired token fails
    past = (datetime.now() - timedelta(hours=1)).strftime('%Y-%m-%d %H:%M:%S')
    with db_conn.cursor() as cur:
        cur.execute(
            'UPDATE email_verification_tokens SET expires_at = %s WHERE token_hash = %s',
            (past, hash_token(first_token)),
        )
    db_conn.commit()
    exp_res = client.post('/api/auth?action=verify_email', json={'token': first_token}, headers={'X-CSRF-Token': csrf_token})
    assert exp_res.status_code == 400

    # Resend issues fresh token and invalidates prior
    resend = client.post('/api/auth?action=resend_verification', json={'email': 'asha@verified.test'}, headers={'X-CSRF-Token': csrf_token})
    assert resend.status_code == 200
    assert len(smtp_outbox) == 2
    fresh_token = extract_token_from_email(smtp_outbox[1]['body'])

    ok = client.post('/api/auth?action=verify_email', json={'token': fresh_token}, headers={'X-CSRF-Token': csrf_token})
    assert ok.status_code == 200

    # Single-use: second verification fails
    reuse = client.post('/api/auth?action=verify_email', json={'token': fresh_token}, headers={'X-CSRF-Token': csrf_token})
    assert reuse.status_code == 400

    # Login now succeeds
    login_ok = client.post(
        '/api/auth?action=login',
        json={'email': 'asha@verified.test', 'password': 'StrongPassword1!'},
        headers={'X-CSRF-Token': csrf_token},
    )
    assert login_ok.status_code == 200
    assert login_ok.get_json()['user']['emailVerified'] is True


def test_forgot_and_reset_password_flow(app, client, csrf_token, smtp_outbox, db_conn):
    email, old_password = get_seed_credentials('msme-b')
    # Log in in a separate client to verify reset revokes active sessions
    other_client = app.test_client()
    login_as(other_client, 'msme-b')

    # Unknown email returns same generic 200 without sending email
    unknown = client.post('/api/auth?action=forgot_password', json={'email': 'nobody@example.test'}, headers={'X-CSRF-Token': csrf_token})
    assert unknown.status_code == 200
    assert len(smtp_outbox) == 0

    req = client.post('/api/auth?action=forgot_password', json={'email': email}, headers={'X-CSRF-Token': csrf_token})
    assert req.status_code == 200
    assert len(smtp_outbox) == 1
    reset_token = extract_token_from_email(smtp_outbox[0]['body'])

    # Short password rejected without burning token
    short = client.post(
        '/api/auth?action=reset_password',
        json={'token': reset_token, 'newPassword': 'short', 'confirmPassword': 'short'},
        headers={'X-CSRF-Token': csrf_token},
    )
    assert short.status_code == 400
    assert short.get_json()['errorCode'] == 'PASSWORD_SHORT'

    # Valid reset succeeds
    reset_ok = client.post(
        '/api/auth?action=reset_password',
        json={'token': reset_token, 'newPassword': 'NewSecurePassword#2', 'confirmPassword': 'NewSecurePassword#2'},
        headers={'X-CSRF-Token': csrf_token},
    )
    assert reset_ok.status_code == 200

    # Single-use: reusing token fails
    reuse = client.post(
        '/api/auth?action=reset_password',
        json={'token': reset_token, 'newPassword': 'AnotherPassword#3', 'confirmPassword': 'AnotherPassword#3'},
        headers={'X-CSRF-Token': csrf_token},
    )
    assert reuse.status_code == 400

    # Other active session revoked
    assert other_client.get('/api/bootstrap').status_code == 401

    # Old password fails, new password works
    old_login = client.post('/api/auth?action=login', json={'email': email, 'password': old_password}, headers={'X-CSRF-Token': csrf_token})
    assert old_login.status_code == 401
    new_login = client.post('/api/auth?action=login', json={'email': email, 'password': 'NewSecurePassword#2'}, headers={'X-CSRF-Token': csrf_token})
    assert new_login.status_code == 200


def test_forgot_password_unconfigured_smtp(client, csrf_token):
    res = client.post('/api/auth?action=forgot_password', json={'email': 'any@example.test'}, headers={'X-CSRF-Token': csrf_token})
    assert res.status_code == 503
    assert res.get_json()['errorCode'] == 'EMAIL_NOT_CONFIGURED'


def test_change_password_revokes_other_sessions(app, client):
    other_client = app.test_client()
    login_as(other_client, 'msme-a')

    csrf = login_as(client, 'msme-a')
    email, old_password = get_seed_credentials('msme-a')

    bad = client.post(
        '/api/auth?action=change_password',
        json={'currentPassword': 'Wrong!', 'newPassword': 'ChangedPass#2026', 'confirmPassword': 'ChangedPass#2026'},
        headers={'X-CSRF-Token': csrf},
    )
    assert bad.status_code == 401

    same = client.post(
        '/api/auth?action=change_password',
        json={'currentPassword': old_password, 'newPassword': old_password, 'confirmPassword': old_password},
        headers={'X-CSRF-Token': csrf},
    )
    assert same.status_code == 400
    assert same.get_json()['errorCode'] == 'PASSWORD_SAME'

    ok = client.post(
        '/api/auth?action=change_password',
        json={'currentPassword': old_password, 'newPassword': 'ChangedPass#2026', 'confirmPassword': 'ChangedPass#2026'},
        headers={'X-CSRF-Token': csrf},
    )
    assert ok.status_code == 200

    # Current client remains authenticated, other session revoked
    assert client.get('/api/bootstrap').status_code == 200
    assert other_client.get('/api/bootstrap').status_code == 401
