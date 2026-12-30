-- ============================================================================
-- UdyamSetu — MSME Collaborative Inventory & Logistics Platform
-- MySQL / MariaDB Database Schema (XAMPP & MySQL 8.0 Compatible)
-- Charset: utf8mb4 for full Indian multilingual script support
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `udyamsetu`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `udyamsetu`;

-- 1. Roles
CREATE TABLE IF NOT EXISTS `roles` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `name` VARCHAR(64) NOT NULL,
  `description` VARCHAR(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Clusters
CREATE TABLE IF NOT EXISTS `clusters` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `region` VARCHAR(160) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Users (Authentication, RBAC, Per-User Language Preference)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role_id` VARCHAR(32) NOT NULL,
  `org_id` VARCHAR(32) NOT NULL,
  `organization_name` VARCHAR(160) NOT NULL,
  `short_name` VARCHAR(80) NOT NULL,
  `category` VARCHAR(120) NOT NULL DEFAULT '',
  `location` VARCHAR(120) NOT NULL DEFAULT '',
  `phone` VARCHAR(64) NOT NULL DEFAULT '',
  `initials` VARCHAR(8) NOT NULL DEFAULT 'US',
  `avatar_class` VARCHAR(32) NOT NULL DEFAULT '',
  `cluster_id` VARCHAR(32) NULL,
  `assigned_warehouse_id` VARCHAR(32) NULL,
  `account_status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `email_verified` TINYINT(1) NOT NULL DEFAULT 1,
  `email_verified_at` DATETIME NULL,
  `preferred_lang` VARCHAR(8) NOT NULL DEFAULT 'en',
  `lang_customized` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_users_cluster` FOREIGN KEY (`cluster_id`) REFERENCES `clusters`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. MSMEs
CREATE TABLE IF NOT EXISTS `msmes` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `owner_user_id` VARCHAR(32) NOT NULL,
  `cluster_id` VARCHAR(32) NULL,
  `business_name` VARCHAR(160) NOT NULL,
  `short_name` VARCHAR(80) NOT NULL,
  `category` VARCHAR(120) NOT NULL,
  `location` VARCHAR(120) NOT NULL,
  `contact` VARCHAR(200) NOT NULL,
  `participating_status` VARCHAR(48) NOT NULL DEFAULT 'Active Member',
  `in_primary_cluster` TINYINT(1) NOT NULL DEFAULT 1,
  `sharing_mode` ENUM('all', 'selected') NOT NULL DEFAULT 'all',
  `selected_item_ids_json` TEXT NOT NULL,
  `hide_qty` TINYINT(1) NOT NULL DEFAULT 0,
  `visibility` ENUM('all', 'cluster') NOT NULL DEFAULT 'all',
  CONSTRAINT `fk_msmes_user` FOREIGN KEY (`owner_user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_msmes_cluster` FOREIGN KEY (`cluster_id`) REFERENCES `clusters`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Logistics Partners
CREATE TABLE IF NOT EXISTS `logistics_partners` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(32) NOT NULL,
  `cluster_id` VARCHAR(32) NULL,
  `company_name` VARCHAR(160) NOT NULL,
  `short_name` VARCHAR(80) NOT NULL,
  `location` VARCHAR(120) NOT NULL,
  `contact` VARCHAR(200) NOT NULL,
  `verified_status` VARCHAR(48) NOT NULL DEFAULT 'Verified Carrier',
  CONSTRAINT `fk_lp_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_lp_cluster` FOREIGN KEY (`cluster_id`) REFERENCES `clusters`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Warehouses
CREATE TABLE IF NOT EXISTS `warehouses` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `owner_msme_id` VARCHAR(32) NULL,
  `manager_user_id` VARCHAR(32) NULL,
  `cluster_id` VARCHAR(32) NULL,
  `location` VARCHAR(160) NOT NULL,
  `total_capacity` INT NOT NULL,
  `available_capacity` INT NOT NULL,
  `unit` VARCHAR(32) NOT NULL DEFAULT 'sq ft',
  `storage_type` VARCHAR(48) NOT NULL DEFAULT 'Dry',
  `available_from` VARCHAR(20) NOT NULL,
  `available_to` VARCHAR(20) NOT NULL,
  `price` VARCHAR(80) NOT NULL DEFAULT 'Contact for price',
  `status` ENUM('Available', 'Full', 'Maintenance') NOT NULL DEFAULT 'Available',
  CONSTRAINT `fk_wh_owner` FOREIGN KEY (`owner_msme_id`) REFERENCES `msmes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_wh_manager` FOREIGN KEY (`manager_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_wh_cluster` FOREIGN KEY (`cluster_id`) REFERENCES `clusters`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Warehouse Requests
CREATE TABLE IF NOT EXISTS `warehouse_requests` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `warehouse_id` VARCHAR(32) NOT NULL,
  `requester_msme_id` VARCHAR(32) NOT NULL,
  `needed_capacity` INT NOT NULL,
  `from_date` VARCHAR(20) NOT NULL,
  `to_date` VARCHAR(20) NOT NULL,
  `notes` TEXT,
  `status` ENUM('Pending', 'Confirmed', 'Declined', 'Completed') NOT NULL DEFAULT 'Pending',
  `created_at` VARCHAR(32) NOT NULL,
  CONSTRAINT `fk_wr_warehouse` FOREIGN KEY (`warehouse_id`) REFERENCES `warehouses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_wr_requester` FOREIGN KEY (`requester_msme_id`) REFERENCES `msmes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Inventory (Private by default)
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `owner_msme_id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `barcode` VARCHAR(64) NULL,
  `description` TEXT,
  `category` VARCHAR(80) NOT NULL,
  `qty` INT NOT NULL DEFAULT 0,
  `unit` VARCHAR(32) NOT NULL,
  `min_level` INT NOT NULL DEFAULT 0,
  `warehouse_location` VARCHAR(160) NOT NULL,
  `warehouse_id` VARCHAR(32) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_inv_owner_barcode` (`owner_msme_id`, `barcode`),
  CONSTRAINT `fk_inv_msme` FOREIGN KEY (`owner_msme_id`) REFERENCES `msmes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_inv_wh` FOREIGN KEY (`warehouse_id`) REFERENCES `warehouses`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Shared Inventory ("Share with Everyone" explicit sharing state)
CREATE TABLE IF NOT EXISTS `shared_inventory` (
  `item_id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `owner_msme_id` VARCHAR(32) NOT NULL,
  `is_shared` TINYINT(1) NOT NULL DEFAULT 0,
  `shared_qty` INT NOT NULL DEFAULT 0,
  `visibility` ENUM('everyone', 'cluster') NOT NULL DEFAULT 'everyone',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_si_item` FOREIGN KEY (`item_id`) REFERENCES `inventory`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_si_owner` FOREIGN KEY (`owner_msme_id`) REFERENCES `msmes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Stock Requests
CREATE TABLE IF NOT EXISTS `stock_requests` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `requester_msme_id` VARCHAR(32) NOT NULL,
  `provider_msme_id` VARCHAR(32) NOT NULL,
  `item_id` VARCHAR(32) NOT NULL,
  `product_name` VARCHAR(160) NOT NULL,
  `qty` INT NOT NULL,
  `unit` VARCHAR(32) NOT NULL,
  `required_date` VARCHAR(20) NOT NULL,
  `pickup_location` VARCHAR(160) NOT NULL,
  `message` TEXT,
  `status` ENUM('Pending', 'Approved', 'Ready for Pickup', 'In Transit', 'Completed', 'Rejected', 'Cancelled') NOT NULL DEFAULT 'Pending',
  `reject_reason` TEXT,
  `linked_transport_id` VARCHAR(32) NULL,
  `history_json` TEXT NOT NULL,
  `created_at` VARCHAR(32) NOT NULL,
  CONSTRAINT `fk_sr_requester` FOREIGN KEY (`requester_msme_id`) REFERENCES `msmes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_sr_provider` FOREIGN KEY (`provider_msme_id`) REFERENCES `msmes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_sr_item` FOREIGN KEY (`item_id`) REFERENCES `inventory`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Transport Offers (Logistics Vehicles & Services)
CREATE TABLE IF NOT EXISTS `transport_offers` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `provider_id` VARCHAR(32) NOT NULL,
  `vehicle_type` VARCHAR(160) NOT NULL,
  `vehicle_number` VARCHAR(48) NOT NULL DEFAULT '',
  `route` VARCHAR(160) NOT NULL,
  `capacity` INT NOT NULL,
  `unit` VARCHAR(32) NOT NULL DEFAULT 'kg',
  `schedule_note` TEXT,
  `availability_status` ENUM('Available', 'In Transit', 'Maintenance') NOT NULL DEFAULT 'Available',
  CONSTRAINT `fk_to_provider` FOREIGN KEY (`provider_id`) REFERENCES `logistics_partners`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Deliveries (Transport Bookings & Delivery Tracking)
CREATE TABLE IF NOT EXISTS `deliveries` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `provider_id` VARCHAR(32) NOT NULL,
  `requester_msme_id` VARCHAR(32) NOT NULL,
  `offer_id` VARCHAR(32) NULL,
  `vehicle_type` VARCHAR(160) NOT NULL,
  `pickup` VARCHAR(160) NOT NULL,
  `destination` VARCHAR(160) NOT NULL,
  `total_capacity` INT NOT NULL,
  `used_capacity` INT NOT NULL,
  `unit` VARCHAR(32) NOT NULL DEFAULT 'kg',
  `scheduled_date` VARCHAR(20) NOT NULL,
  `status` ENUM('Requested', 'Accepted', 'Scheduled', 'Picked Up', 'In Transit', 'Delivered', 'Rejected') NOT NULL DEFAULT 'Requested',
  `is_shared_pool` TINYINT(1) NOT NULL DEFAULT 0,
  `linked_request_id` VARCHAR(32) NULL,
  `notes` TEXT,
  `participants_json` TEXT NOT NULL,
  `history_json` TEXT NOT NULL,
  CONSTRAINT `fk_del_provider` FOREIGN KEY (`provider_id`) REFERENCES `logistics_partners`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_del_requester` FOREIGN KEY (`requester_msme_id`) REFERENCES `msmes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Procurement Requirements
CREATE TABLE IF NOT EXISTS `procurement_requirements` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `material` VARCHAR(160) NOT NULL,
  `qty` INT NOT NULL,
  `unit` VARCHAR(32) NOT NULL,
  `msme_id` VARCHAR(32) NOT NULL,
  `expected_date` VARCHAR(20) NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'Open',
  `group_id` VARCHAR(32) NULL,
  CONSTRAINT `fk_pr_msme` FOREIGN KEY (`msme_id`) REFERENCES `msmes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Procurement Groups
CREATE TABLE IF NOT EXISTS `procurement_groups` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `material_key` VARCHAR(120) NOT NULL,
  `display_material` VARCHAR(160) NOT NULL,
  `member_ids_json` TEXT NOT NULL,
  `requirement_ids_json` TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Notifications
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(32) NOT NULL PRIMARY KEY,
  `to_user_id` VARCHAR(32) NOT NULL,
  `type` VARCHAR(48) NOT NULL,
  `text` TEXT NOT NULL,
  `timestamp` VARCHAR(32) NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `link_screen` VARCHAR(48) NOT NULL,
  `link_id` VARCHAR(32) NOT NULL DEFAULT '',
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`to_user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Platform Activities
CREATE TABLE IF NOT EXISTS `activities` (
  `id` VARCHAR(48) NOT NULL PRIMARY KEY,
  `cluster_id` VARCHAR(32) NULL,
  `actor_user_id` VARCHAR(32) NULL,
  `actor` VARCHAR(160) NOT NULL,
  `action` TEXT NOT NULL,
  `reference` VARCHAR(48) NOT NULL,
  `timestamp` VARCHAR(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Documents & Records
CREATE TABLE IF NOT EXISTS `documents` (
  `id` VARCHAR(48) NOT NULL PRIMARY KEY,
  `doc_number` VARCHAR(48) NOT NULL,
  `doc_type` VARCHAR(48) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `tx_type` VARCHAR(48) NOT NULL,
  `tx_id` VARCHAR(48) NOT NULL,
  `issue_date` VARCHAR(20) NOT NULL,
  `status` VARCHAR(32) NOT NULL,
  `allowed_parties_json` TEXT NOT NULL,
  `scope_role` VARCHAR(32) NOT NULL,
  `payload_json` LONGTEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. Sessions (Server-side authenticated session store)
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(32) NOT NULL,
  `ip_address` VARCHAR(64) NOT NULL DEFAULT '',
  `user_agent` VARCHAR(255) NOT NULL DEFAULT '',
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_sess_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. Schema Migrations Ledger
CREATE TABLE IF NOT EXISTS `schema_migrations` (
  `version` VARCHAR(64) NOT NULL PRIMARY KEY,
  `description` VARCHAR(255) NOT NULL DEFAULT '',
  `applied_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. Concurrency-Safe ID Sequences
CREATE TABLE IF NOT EXISTS `id_sequences` (
  `seq_key` VARCHAR(64) NOT NULL PRIMARY KEY,
  `last_val` BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. Email Verification Tokens (SHA-256 hashed, single-use, expiring)
CREATE TABLE IF NOT EXISTS `email_verification_tokens` (
  `token_hash` VARCHAR(64) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(32) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_evt_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 22. Password Reset Tokens (SHA-256 hashed, single-use, expiring)
CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
  `token_hash` VARCHAR(64) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(32) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_prt_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 23. Login & Auth Attempt Rate Limiting
CREATE TABLE IF NOT EXISTS `login_attempts` (
  `id` BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `action` VARCHAR(32) NOT NULL DEFAULT 'login',
  `email` VARCHAR(160) NOT NULL DEFAULT '',
  `ip_address` VARCHAR(64) NOT NULL DEFAULT '',
  `attempted_at` DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indexes for query efficiency
CREATE INDEX `idx_users_role` ON `users`(`role_id`);
CREATE INDEX `idx_users_cluster` ON `users`(`cluster_id`);
CREATE INDEX `idx_inv_owner` ON `inventory`(`owner_msme_id`);
CREATE INDEX `idx_si_shared` ON `shared_inventory`(`is_shared`, `shared_qty`);
CREATE INDEX `idx_sr_req` ON `stock_requests`(`requester_msme_id`, `status`);
CREATE INDEX `idx_sr_prov` ON `stock_requests`(`provider_msme_id`, `status`);
CREATE INDEX `idx_del_prov` ON `deliveries`(`provider_id`, `status`);
CREATE INDEX `idx_notif_user` ON `notifications`(`to_user_id`, `is_read`);
CREATE INDEX `idx_sess_expires` ON `sessions`(`expires_at`);
CREATE INDEX `idx_evt_user` ON `email_verification_tokens`(`user_id`);
CREATE INDEX `idx_evt_expires` ON `email_verification_tokens`(`expires_at`);
CREATE INDEX `idx_prt_user` ON `password_reset_tokens`(`user_id`);
CREATE INDEX `idx_prt_expires` ON `password_reset_tokens`(`expires_at`);
CREATE INDEX `idx_la_act_email_ip` ON `login_attempts`(`action`, `email`, `ip_address`, `attempted_at`);
CREATE INDEX `idx_la_act_ip` ON `login_attempts`(`action`, `ip_address`, `attempted_at`);
