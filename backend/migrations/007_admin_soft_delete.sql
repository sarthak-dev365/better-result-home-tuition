USE better_result_home_tuition;

ALTER TABLE contact_inquiries
    ADD COLUMN deleted_at DATETIME NULL DEFAULT NULL,
    ADD COLUMN deleted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    ADD COLUMN delete_reason VARCHAR(500) NULL DEFAULT NULL,
    ADD INDEX idx_contact_inquiries_deleted (deleted_at, id);

ALTER TABLE tutor_requests
    ADD COLUMN deleted_at DATETIME NULL DEFAULT NULL,
    ADD COLUMN deleted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    ADD COLUMN delete_reason VARCHAR(500) NULL DEFAULT NULL,
    ADD INDEX idx_tutor_requests_deleted (deleted_at, id);

ALTER TABLE free_demo_requests
    ADD COLUMN deleted_at DATETIME NULL DEFAULT NULL,
    ADD COLUMN deleted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    ADD COLUMN delete_reason VARCHAR(500) NULL DEFAULT NULL,
    ADD INDEX idx_free_demo_requests_deleted (deleted_at, id);

ALTER TABLE teacher_applications
    ADD COLUMN deleted_at DATETIME NULL DEFAULT NULL,
    ADD COLUMN deleted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    ADD COLUMN delete_reason VARCHAR(500) NULL DEFAULT NULL,
    ADD INDEX idx_teacher_applications_deleted (deleted_at, id);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT UNSIGNED NOT NULL,
    action VARCHAR(50) NOT NULL,
    resource VARCHAR(50) NOT NULL,
    record_id BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_actor (admin_id, created_at),
    INDEX idx_audit_target (resource, record_id),
    INDEX idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
