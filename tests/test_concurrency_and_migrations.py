from concurrent.futures import ThreadPoolExecutor
from tests.conftest import TEST_DB_NAME, _connect
from backend.utils.helpers import next_prefixed_id
from backend.utils.migrations import run_migrations


def test_concurrent_next_prefixed_id_no_duplicates(db_conn):
    workers = 8
    per_worker = 5

    def _allocate(_):
        conn = _connect(database=TEST_DB_NAME)
        ids = []
        try:
            for _ in range(per_worker):
                ids.append(next_prefixed_id(conn, 'stock_requests', 'SR-', 1000))
                conn.commit()
            return ids
        finally:
            conn.close()

    with ThreadPoolExecutor(max_workers=workers) as ex:
        results = list(ex.map(_allocate, range(workers)))

    all_ids = [item for sub in results for item in sub]
    assert len(all_ids) == workers * per_worker
    assert len(set(all_ids)) == workers * per_worker


def test_migration_upgrades_legacy_users_table_without_data_loss(test_db_ready):
    temp_db = f'{test_db_ready}_migcheck'
    root_conn = _connect(database=None)
    try:
        with root_conn.cursor() as cur:
            cur.execute(f"DROP DATABASE IF EXISTS `{temp_db}`")
            cur.execute(f"CREATE DATABASE `{temp_db}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        root_conn.commit()
    finally:
        root_conn.close()

    conn = _connect(database=temp_db)
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                CREATE TABLE `users` (
                  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
                  `name` VARCHAR(120) NOT NULL,
                  `email` VARCHAR(160) NOT NULL UNIQUE,
                  `password_hash` VARCHAR(255) NOT NULL,
                  `role_id` VARCHAR(32) NOT NULL,
                  `org_id` VARCHAR(32) NOT NULL,
                  `organization_name` VARCHAR(160) NOT NULL,
                  `short_name` VARCHAR(80) NOT NULL,
                  `account_status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active'
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """
            )
            cur.execute(
                "INSERT INTO users (id, name, email, password_hash, role_id, org_id, organization_name, short_name) "
                "VALUES ('legacy-1', 'Legacy User', 'legacy@example.in', 'hash', 'msme', 'legacy-1', 'Legacy Co', 'Legacy')"
            )
        conn.commit()

        run_migrations(conn)
        # Running twice must be idempotent
        run_migrations(conn)

        with conn.cursor() as cur:
            cur.execute("SELECT id, email, email_verified FROM users WHERE id = 'legacy-1'")
            row = cur.fetchone()
            assert row is not None
            assert row['email'] == 'legacy@example.in'
            assert int(row['email_verified']) == 1
            cur.execute("SHOW TABLES LIKE 'id_sequences'")
            assert cur.fetchone() is not None
            cur.execute("SHOW TABLES LIKE 'password_reset_tokens'")
            assert cur.fetchone() is not None
    finally:
        conn.close()
        cleanup = _connect(database=None)
        try:
            with cleanup.cursor() as cur:
                cur.execute(f"DROP DATABASE IF EXISTS `{temp_db}`")
            cleanup.commit()
        finally:
            cleanup.close()


def test_migration_002_adds_barcode_without_data_loss(test_db_ready):
    temp_db = f'{test_db_ready}_migbc'
    root_conn = _connect(database=None)
    try:
        with root_conn.cursor() as cur:
            cur.execute(f"DROP DATABASE IF EXISTS `{temp_db}`")
            cur.execute(f"CREATE DATABASE `{temp_db}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        root_conn.commit()
    finally:
        root_conn.close()

    conn = _connect(database=temp_db)
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                CREATE TABLE `users` (
                  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
                  `email` VARCHAR(160) NOT NULL UNIQUE,
                  `account_status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active'
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """
            )
            cur.execute(
                """
                CREATE TABLE `inventory` (
                  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
                  `owner_msme_id` VARCHAR(32) NOT NULL,
                  `name` VARCHAR(160) NOT NULL,
                  `qty` INT NOT NULL DEFAULT 0
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """
            )
            cur.execute("INSERT INTO inventory (id, owner_msme_id, name, qty) VALUES ('OLD-1', 'msme-a', 'Old Box 1', 12)")
            cur.execute("INSERT INTO inventory (id, owner_msme_id, name, qty) VALUES ('OLD-2', 'msme-a', 'Old Box 2', 30)")
        conn.commit()

        run_migrations(conn)
        run_migrations(conn)

        with conn.cursor() as cur:
            cur.execute("SELECT id, name, qty, barcode FROM inventory ORDER BY id")
            rows = cur.fetchall()
            assert [(r['id'], r['name'], int(r['qty']), r['barcode']) for r in rows] == [
                ('OLD-1', 'Old Box 1', 12, None),
                ('OLD-2', 'Old Box 2', 30, None),
            ]
            cur.execute(
                "SELECT INDEX_NAME FROM information_schema.STATISTICS "
                "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'inventory' AND INDEX_NAME = 'uq_inv_owner_barcode'"
            )
            assert cur.fetchone() is not None
    finally:
        conn.close()
        cleanup = _connect(database=None)
        try:
            with cleanup.cursor() as cur:
                cur.execute(f"DROP DATABASE IF EXISTS `{temp_db}`")
            cleanup.commit()
        finally:
            cleanup.close()
