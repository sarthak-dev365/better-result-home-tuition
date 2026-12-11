-- =====================================================
-- BETTER RESULT HOME TUITION
-- Migration: 001_contact_inquiries_upgrade
-- Purpose: Homepage Contact Form Integration
-- =====================================================

USE better_result_home_tuition;

ALTER TABLE contact_inquiries

    MODIFY COLUMN email VARCHAR(191)
    NULL DEFAULT NULL,

    ADD COLUMN student_class VARCHAR(50)
    NULL DEFAULT NULL
    AFTER enquiry,

    ADD COLUMN subject VARCHAR(150)
    NULL DEFAULT NULL
    AFTER student_class,

    ADD COLUMN source ENUM('contact_page', 'homepage')
    NOT NULL DEFAULT 'contact_page'
    AFTER message,

    ADD INDEX idx_contact_source (source);

-- Verify updated table structure
SHOW COLUMNS FROM contact_inquiries;

-- Verify existing records
SELECT
    id,
    reference_code,
    name,
    enquiry,
    student_class,
    subject,
    source,
    status,
    created_at
FROM contact_inquiries
ORDER BY id DESC;

-- End of migration
