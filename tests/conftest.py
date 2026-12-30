import os
import re
from pathlib import Path
import pymysql
from pymysql.cursors import DictCursor
import pytest
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
if (BASE_DIR / '.env').exists():
    load_dotenv(BASE_DIR / '.env')

from backend import create_app
from backend.services.seed_service import SEED_USERS, seed_database
from backend.utils.db import _split_schema_statements, reset_schema_cache
from backend.utils.migrations import run_migrations

LIVE_DB_NAME = os.getenv('DB_NAME', 'udyamsetu').strip()
TEST_DB_HOST = os.getenv('TEST_DB_HOST', os.getenv('DB_HOST', '127.0.0.1')).strip()
TEST_DB_PORT = int(os.getenv('TEST_DB_PORT', os.getenv('DB_PORT', '3307')) or 3307)
TEST_DB_USER = os.getenv('TEST_DB_USER', os.getenv('DB_USER', 'root')).strip()
TEST_DB_PASSWORD = os.getenv('TEST_DB_PASSWORD', os.getenv('DB_PASSWORD', ''))
TEST_DB_NAME = os.getenv('TEST_DB_NAME', 'udyamsetu_test').strip()

# Hard safety guard: never allow tests to touch the live application database.
assert TEST_DB_NAME and TEST_DB_NAME.lower() != LIVE_DB_NAME.lower(), (
    f"Refusing to run tests against live database '{LIVE_DB_NAME}'. "
    "Set TEST_DB_NAME to a separate database (e.g., udyamsetu_test)."
)


def _connect(database=None):
    kwargs = {
        'host': TEST_DB_HOST,
        'port': TEST_DB_PORT,
        'user': TEST_DB_USER,
        'password': TEST_DB_PASSWORD,
        'charset': 'utf8mb4',
        'cursorclass': DictCursor,
        'autocommit': False,
        'connect_timeout': 5,
    }
    if database:
        kwargs['database'] = database
    return pymysql.connect(**kwargs)


@pytest.fixture(scope='session')
def test_db_ready():
    safe_db = TEST_DB_NAME.replace('`', '')
    admin_conn = _connect(database=None)
    try:
        with admin_conn.cursor() as cur:
            cur.execute(f"DROP DATABASE IF EXISTS `{safe_db}`")
            cur.execute(
                f"CREATE DATABASE `{safe_db}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        admin_conn.commit()
    finally:
        admin_conn.close()

    conn = _connect(database=TEST_DB_NAME)
    try:
        schema_sql = (BASE_DIR / 'database' / 'schema.sql').read_text(encoding='utf-8')
        with conn.cursor() as cur:
            for stmt in _split_schema_statements(schema_sql):
                cur.execute(stmt)
        conn.commit()
        run_migrations(conn)
        seed_database(conn)
    finally:
        conn.close()

    reset_schema_cache()
    yield TEST_DB_NAME

    # Clean up test DB cache; leave schema intact or inspectable after run.
    reset_schema_cache(TEST_DB_NAME)


@pytest.fixture
def db_conn(test_db_ready):
    conn = _connect(database=TEST_DB_NAME)
    try:
        seed_database(conn)
        yield conn
    finally:
        conn.close()


@pytest.fixture
def app(db_conn):
    application = create_app({
        'TESTING': True,
        'APP_ENV': 'testing',
        'SECRET_KEY': 'test-secret-key-not-for-production-123456',
        'SESSION_COOKIE_SECURE': False,
        'DB_HOST': TEST_DB_HOST,
        'DB_PORT': TEST_DB_PORT,
        'DB_NAME': TEST_DB_NAME,
        'DB_USER': TEST_DB_USER,
        'DB_PASSWORD': TEST_DB_PASSWORD,
        # SMTP intentionally unset by default to verify real unconfigured handling.
        'SMTP_HOST': '',
        'SMTP_PORT': 587,
        'SMTP_USER': '',
        'SMTP_PASSWORD': '',
        'SMTP_FROM': '',
        'SMTP_USE_TLS': False,
        'SMTP_USE_SSL': False,
        'APP_BASE_URL': 'http://localhost:5000',
    })
    yield application


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def csrf_token(client):
    res = client.get('/api/auth?action=me')
    assert res.status_code == 200
    return res.get_json()['csrfToken']


@pytest.fixture
def smtp_outbox(app, monkeypatch):
    """Enable SMTP config in test app and capture outgoing emails without network access."""
    app.config.update({
        'SMTP_HOST': 'smtp.example.test',
        'SMTP_PORT': 587,
        'SMTP_FROM': 'noreply@udyamsetu.test',
        'SMTP_USER': 'mailer',
        'SMTP_PASSWORD': 'test-password',
        'SMTP_USE_TLS': True,
    })
    outbox = []

    def _fake_send(to_email, subject, text_body, html_body=None):
        outbox.append({'to': to_email, 'subject': subject, 'body': text_body, 'html': html_body})

    monkeypatch.setattr('backend.routes.auth.send_email', _fake_send)
    return outbox


def get_seed_credentials(user_id: str) -> tuple[str, str]:
    for u in SEED_USERS:
        if u['id'] == user_id:
            return u['email'], u['password']
    raise KeyError(user_id)


def login_as(client, user_id: str) -> str:
    """Authenticate a Flask test client as a seeded user and return its fresh CSRF token."""
    me = client.get('/api/auth?action=me').get_json()
    token = me['csrfToken']
    email, password = get_seed_credentials(user_id)
    res = client.post(
        '/api/auth?action=login',
        json={'email': email, 'password': password, 'rememberMe': False},
        headers={'X-CSRF-Token': token},
    )
    assert res.status_code == 200, res.get_json()
    return res.get_json()['csrfToken']


def extract_token_from_email(body: str) -> str:
    m = re.search(r'[?&]token=([A-Za-z0-9_\-]+)', body)
    assert m, f'No token found in email body: {body}'
    return m.group(1)
