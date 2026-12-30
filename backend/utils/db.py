import re
from contextlib import contextmanager
from pathlib import Path
import pymysql
from pymysql.cursors import DictCursor
from flask import current_app, g

from backend.config import BASE_DIR, Config
from backend.utils.migrations import run_migrations

SCHEMA_PATH = BASE_DIR / 'database' / 'schema.sql'
_VERIFIED_DBS: set[str] = set()


def _db_settings():
    cfg = current_app.config if current_app else {}
    return {
        'host': cfg.get('DB_HOST', Config.DB_HOST),
        'port': int(cfg.get('DB_PORT', Config.DB_PORT)),
        'name': cfg.get('DB_NAME', Config.DB_NAME),
        'user': cfg.get('DB_USER', Config.DB_USER),
        'password': cfg.get('DB_PASSWORD', Config.DB_PASSWORD),
    }


def _connect_mysql(database=None, settings=None):
    s = settings or _db_settings()
    kwargs = {
        'host': s['host'],
        'port': s['port'],
        'user': s['user'],
        'password': s['password'],
        'charset': 'utf8mb4',
        'cursorclass': DictCursor,
        'autocommit': False,
        'connect_timeout': 5,
    }
    if database:
        kwargs['database'] = database
    return pymysql.connect(**kwargs)


def _create_database_if_missing(settings=None):
    s = settings or _db_settings()
    safe_db = s['name'].replace('`', '')
    conn = _connect_mysql(database=None, settings=s)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"CREATE DATABASE IF NOT EXISTS `{safe_db}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        conn.commit()
    finally:
        conn.close()


def _split_schema_statements(sql_text: str):
    lines = [
        line for line in sql_text.splitlines()
        if line.strip() and not line.strip().startswith('--')
    ]
    cleaned = '\n'.join(lines)
    cleaned = re.sub(r'CREATE\s+DATABASE[\s\S]*?;', '', cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r'^\s*USE\s+[^;]*;', '', cleaned, flags=re.IGNORECASE | re.MULTILINE)
    return [stmt.strip() for stmt in cleaned.split(';') if stmt.strip()]


def ensure_schema_and_seed(conn, db_name: str | None = None):
    key = db_name or _db_settings()['name']
    if key in _VERIFIED_DBS:
        return

    with conn.cursor() as cur:
        cur.execute("SHOW TABLES LIKE 'users'")
        has_users_table = cur.fetchone() is not None

        if not has_users_table and SCHEMA_PATH.exists():
            sql_text = SCHEMA_PATH.read_text(encoding='utf-8')
            for stmt in _split_schema_statements(sql_text):
                cur.execute(stmt)
            conn.commit()

    # Always run idempotent migrations so existing databases are safely upgraded.
    run_migrations(conn)

    with conn.cursor() as cur:
        cur.execute('SELECT COUNT(*) AS cnt FROM `users`')
        row = cur.fetchone()
        user_count = int(row['cnt']) if row else 0

    if user_count == 0:
        from backend.services.seed_service import seed_database
        seed_database(conn)

    _VERIFIED_DBS.add(key)


def reset_schema_cache(db_name: str | None = None):
    if db_name:
        _VERIFIED_DBS.discard(db_name)
    else:
        _VERIFIED_DBS.clear()


def get_db():
    if 'db_conn' not in g:
        s = _db_settings()
        try:
            conn = _connect_mysql(database=s['name'], settings=s)
        except pymysql.err.OperationalError as exc:
            # Unknown database (1049): auto-create database then connect
            if exc.args and exc.args[0] == 1049:
                _create_database_if_missing(settings=s)
                conn = _connect_mysql(database=s['name'], settings=s)
            else:
                raise
        ensure_schema_and_seed(conn, db_name=s['name'])
        g.db_conn = conn
    return g.db_conn


def close_db(error=None):
    conn = g.pop('db_conn', None)
    if conn is not None:
        try:
            if error is not None:
                conn.rollback()
        except Exception:
            pass
        try:
            conn.close()
        except Exception:
            pass


@contextmanager
def transaction(conn):
    """Run statements atomically and roll back cleanly on error."""
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
