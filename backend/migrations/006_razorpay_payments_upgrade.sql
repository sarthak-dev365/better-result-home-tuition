
-- ======================================================
-- BETTER RESULT HOME TUITION
-- MIGRATION 006 - CORRECTED VERSION
-- RAZORPAY LIVE PAYMENT DATABASE UPGRADE
-- ======================================================

USE better_result_home_tuition;

ALTER TABLE payments

    MODIFY COLUMN razorpay_order_id
        VARCHAR(100)
        CHARACTER SET ascii
        COLLATE ascii_bin
        NOT NULL,

    MODIFY COLUMN razorpay_payment_id
        VARCHAR(100)
        CHARACTER SET ascii
        COLLATE ascii_bin
        NULL DEFAULT NULL,

    ADD COLUMN payment_mode
        ENUM('live', 'test')
        NOT NULL DEFAULT 'live'
        AFTER currency,

    ADD COLUMN gateway_status
        VARCHAR(30)
        NULL DEFAULT NULL
        AFTER status,

    ADD COLUMN payment_method
        VARCHAR(50)
        NULL DEFAULT NULL
        AFTER gateway_status,

    ADD COLUMN gateway_amount_paise
        INT UNSIGNED
        NULL DEFAULT NULL
        AFTER payment_method,

    ADD COLUMN gateway_currency
        CHAR(3)
        NULL DEFAULT NULL
        AFTER gateway_amount_paise,

    ADD COLUMN verification_status
        ENUM('pending', 'verified', 'review_required')
        NOT NULL DEFAULT 'pending'
        AFTER gateway_currency,

    ADD COLUMN verified_at
        DATETIME
        NULL DEFAULT NULL
        AFTER paid_at,

    ADD COLUMN last_reconciled_at
        DATETIME
        NULL DEFAULT NULL
        AFTER verified_at,

    ADD COLUMN refunded_amount_paise
        INT UNSIGNED
        NOT NULL DEFAULT 0
        AFTER last_reconciled_at,

    ADD COLUMN refunded_at
        DATETIME
        NULL DEFAULT NULL
        AFTER refunded_amount_paise,

    ADD COLUMN failure_code
        VARCHAR(100)
        NULL DEFAULT NULL
        AFTER refunded_at,

    ADD COLUMN failure_reason
        VARCHAR(500)
        NULL DEFAULT NULL
        AFTER failure_code,

    ADD INDEX idx_payment_mode
        (payment_mode),

    ADD INDEX idx_payment_verification
        (verification_status),

    ADD INDEX idx_payment_reconciliation
        (last_reconciled_at),

    ADD INDEX idx_payment_paid_at
        (paid_at),

    DROP FOREIGN KEY fk_payment_app,

    ADD CONSTRAINT fk_payment_app_restrict
        FOREIGN KEY (application_id)
        REFERENCES teacher_applications(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT;

-- ======================================================
-- END OF MIGRATION 006
-- ======================================================
