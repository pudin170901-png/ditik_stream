-- DiTik Database Schema (MySQL 8 / MariaDB 10.6+)
CREATE DATABASE IF NOT EXISTS ditik_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ditik_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    role ENUM('admin', 'member') NOT NULL DEFAULT 'member',
    license_key VARCHAR(32) NOT NULL UNIQUE,
    overlay_token VARCHAR(64) NOT NULL UNIQUE,
    expired_at DATETIME NULL,
    status ENUM('active', 'suspended') NOT NULL DEFAULT 'active',
    device_id VARCHAR(128) NULL,
    device_lock_enabled TINYINT(1) NOT NULL DEFAULT 0,
    tiktok_username VARCHAR(100) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_role_status (role, status),
    INDEX idx_expired_at (expired_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sessions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    auth_token VARCHAR(128) NOT NULL UNIQUE,
    device_id VARCHAR(128) NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_expires (user_id, expires_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS overlay_configs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    overlay_key VARCHAR(64) NOT NULL,
    template_id VARCHAR(64) NOT NULL,
    settings_json JSON NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_overlay (user_id, overlay_key),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Default Admin Account (ubah license_key ini di produksi!)
INSERT IGNORE INTO users (name, role, license_key, overlay_token, expired_at, status)
VALUES (
    'Administrator DiTik',
    'admin',
    'zas-admin001',
    'admin_internal_token_do_not_use_for_obs',
    NULL,
    'active'
);

-- Contoh Member Demo (expired 30 hari dari sekarang)
INSERT IGNORE INTO users (name, role, license_key, overlay_token, expired_at, status)
VALUES (
    'Member Demo',
    'member',
    'zas-8492a71k',
    'demo_overlay_token_9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c',
    DATE_ADD(NOW(), INTERVAL 30 DAY),
    'active'
);
