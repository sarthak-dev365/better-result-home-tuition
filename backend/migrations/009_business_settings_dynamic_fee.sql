
USE better_result_home_tuition;

-- Migration 009
-- Business Settings and Dynamic Registration Fee

CREATE TABLE business_settings (
    id TINYINT UNSIGNED NOT NULL DEFAULT 1,

    teacher_registration_fee_paise INT UNSIGNED
        NOT NULL DEFAULT 50000,

    teacher_registration_open TINYINT(1)
        NOT NULL DEFAULT 1,

    business_name VARCHAR(150)
        NOT NULL DEFAULT 'Better Result Home Tuition',

    contact_phone VARCHAR(20) DEFAULT NULL,
    whatsapp_number VARCHAR(20) DEFAULT NULL,
    contact_email VARCHAR(191) DEFAULT NULL,
    business_address VARCHAR(500) DEFAULT NULL,
    business_timings VARCHAR(255) DEFAULT NULL,

    facebook_url VARCHAR(500) DEFAULT NULL,
    instagram_url VARCHAR(500) DEFAULT NULL,
    youtube_url VARCHAR(500) DEFAULT NULL,
    linkedin_url VARCHAR(500) DEFAULT NULL,

    offer_bar_enabled TINYINT(1) NOT NULL DEFAULT 0,
    offer_bar_message VARCHAR(500) DEFAULT NULL,

    updated_by BIGINT UNSIGNED DEFAULT NULL,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT chk_business_settings_singleton
        CHECK (id = 1),

    CONSTRAINT chk_registration_fee_range
        CHECK (
            teacher_registration_fee_paise
            BETWEEN 100 AND 100000000
        )
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;


CREATE TABLE registration_fee_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    old_fee_paise INT UNSIGNED DEFAULT NULL,
    new_fee_paise INT UNSIGNED NOT NULL,

    changed_by BIGINT UNSIGNED DEFAULT NULL,
    change_reason VARCHAR(500) DEFAULT NULL,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    INDEX idx_fee_history_created (created_at),
    INDEX idx_fee_history_admin (changed_by),

    CONSTRAINT chk_new_registration_fee
        CHECK (
            new_fee_paise
            BETWEEN 100 AND 100000000
        )
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;


ALTER TABLE teacher_applications
    ADD COLUMN registration_fee_paise
        INT UNSIGNED NOT NULL DEFAULT 50000
        AFTER payment_status,

    ADD CONSTRAINT chk_application_registration_fee
        CHECK (
            registration_fee_paise
            BETWEEN 100 AND 100000000
        );


START TRANSACTION;

INSERT INTO business_settings (
    id,
    teacher_registration_fee_paise,
    teacher_registration_open,
    business_name
) VALUES (
    1,
    50000,
    1,
    'Better Result Home Tuition'
);

INSERT INTO registration_fee_history (
    old_fee_paise,
    new_fee_paise,
    changed_by,
    change_reason
) VALUES (
    NULL,
    50000,
    NULL,
    'Initial registration fee from migration 009'
);

COMMIT;
