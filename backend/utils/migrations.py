import logging

logger = logging.getLogger(__name__)


def _column_exists(cur, table_name: str, column_name: str) -> bool:
    cur.execute(
        "SELECT 1 FROM information_schema.COLUMNS "
        "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s AND COLUMN_NAME = %s LIMIT 1",
        (table_name, column_name),
    )
    return cur.fetchone() is not None


def _index_exists(cur, table_name: str, index_name: str) -> bool:
    cur.execute(
        "SELECT 1 FROM information_schema.STATISTICS "
        "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s AND INDEX_NAME = %s LIMIT 1",
        (table_name, index_name),
    )
    return cur.fetchone() is not None


def _table_exists(cur, table_name: str) -> bool:
    cur.execute(
        "SELECT 1 FROM information_schema.TABLES "
        "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s LIMIT 1",
        (table_name,),
    )
    return cur.fetchone() is not None


def _ensure_migrations_table(cur):
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS `schema_migrations` (
          `version` VARCHAR(64) NOT NULL PRIMARY KEY,
          `description` VARCHAR(255) NOT NULL DEFAULT '',
          `applied_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """
    )


def _migration_001_phase1_security(cur):
    # Existing users stay verified (DEFAULT 1) so upgrades never lock out current accounts.
    if _table_exists(cur, 'users'):
        if not _column_exists(cur, 'users', 'email_verified'):
            cur.execute(
                "ALTER TABLE `users` "
                "ADD COLUMN `email_verified` TINYINT(1) NOT NULL DEFAULT 1 AFTER `account_status`"
            )
        if not _column_exists(cur, 'users', 'email_verified_at'):
            cur.execute(
                "ALTER TABLE `users` "
                "ADD COLUMN `email_verified_at` DATETIME NULL AFTER `email_verified`"
            )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS `id_sequences` (
          `seq_key` VARCHAR(64) NOT NULL PRIMARY KEY,
          `last_val` BIGINT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS `email_verification_tokens` (
          `token_hash` VARCHAR(64) NOT NULL PRIMARY KEY,
          `user_id` VARCHAR(32) NOT NULL,
          `expires_at` DATETIME NOT NULL,
          `used_at` DATETIME NULL,
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX `idx_evt_user` (`user_id`),
          INDEX `idx_evt_expires` (`expires_at`),
          CONSTRAINT `fk_evt_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
          `token_hash` VARCHAR(64) NOT NULL PRIMARY KEY,
          `user_id` VARCHAR(32) NOT NULL,
          `expires_at` DATETIME NOT NULL,
          `used_at` DATETIME NULL,
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX `idx_prt_user` (`user_id`),
          INDEX `idx_prt_expires` (`expires_at`),
          CONSTRAINT `fk_prt_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS `login_attempts` (
          `id` BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
          `action` VARCHAR(32) NOT NULL DEFAULT 'login',
          `email` VARCHAR(160) NOT NULL DEFAULT '',
          `ip_address` VARCHAR(64) NOT NULL DEFAULT '',
          `attempted_at` DATETIME NOT NULL,
          INDEX `idx_la_act_email_ip` (`action`, `email`, `ip_address`, `attempted_at`),
          INDEX `idx_la_act_ip` (`action`, `ip_address`, `attempted_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """
    )


def _migration_002_inventory_barcode(cur):
    if _table_exists(cur, 'inventory'):
        if not _column_exists(cur, 'inventory', 'barcode'):
            cur.execute(
                "ALTER TABLE `inventory` "
                "ADD COLUMN `barcode` VARCHAR(64) NULL AFTER `name`"
            )
        if not _index_exists(cur, 'inventory', 'uq_inv_owner_barcode'):
            cur.execute(
                "ALTER TABLE `inventory` "
                "ADD UNIQUE KEY `uq_inv_owner_barcode` (`owner_msme_id`, `barcode`)"
            )


DEMO_QR_BARCODES = [
    ('PKG-001', 'msme-a', 'UDYAM-PKG-001'),
    ('PKG-002', 'msme-a', 'UDYAM-PKG-002'),
    ('PKG-003', 'msme-a', 'UDYAM-PKG-003'),
    ('PKG-004', 'msme-a', 'UDYAM-PKG-004'),
    ('STL-001', 'msme-b', 'UDYAM-STL-001'),
    ('PLS-001', 'msme-c', 'UDYAM-PLS-001'),
]


def _migration_003_demo_qr_barcodes(cur):
    if not (_table_exists(cur, 'inventory') and _column_exists(cur, 'inventory', 'barcode')):
        return
    for item_id, owner_id, code in DEMO_QR_BARCODES:
        cur.execute(
            'SELECT 1 FROM `inventory` WHERE owner_msme_id = %s AND barcode = %s LIMIT 1',
            (owner_id, code),
        )
        if cur.fetchone():
            continue
        cur.execute(
            'UPDATE `inventory` SET barcode = %s WHERE id = %s AND owner_msme_id = %s AND barcode IS NULL',
            (code, item_id, owner_id),
        )


MIGRATIONS = [
    ('001_phase1_security', 'Add email verification, password reset tokens, login rate limits, and id_sequences', _migration_001_phase1_security),
    ('002_inventory_barcode', 'Add optional per-business unique barcode column to inventory', _migration_002_inventory_barcode),
    ('003_demo_qr_barcodes', 'Assign demo QR codes to seeded inventory items where barcode is empty', _migration_003_demo_qr_barcodes),
]


def run_migrations(conn):
    """Apply pending idempotent schema migrations without deleting user data."""
    with conn.cursor() as cur:
        _ensure_migrations_table(cur)
        conn.commit()

        cur.execute('SELECT version FROM `schema_migrations`')
        applied = {row['version'] for row in cur.fetchall()}

        for version, description, fn in MIGRATIONS:
            if version in applied:
                continue
            fn(cur)
            cur.execute(
                'INSERT INTO `schema_migrations` (version, description) VALUES (%s, %s)',
                (version, description),
            )
            conn.commit()
            logger.info('Applied migration %s: %s', version, description)
