-- Apply once, with backend stopped and verified backup.
USE better_result_home_tuition;
ALTER TABLE admins
 ADD COLUMN session_version INT UNSIGNED NOT NULL DEFAULT 1,
 ADD COLUMN singleton_guard TINYINT GENERATED ALWAYS AS (1) STORED,
 ADD UNIQUE KEY uq_admin_singleton (singleton_guard);
