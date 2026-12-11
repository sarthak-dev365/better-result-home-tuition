
-- ======================================================
-- BETTER RESULT HOME TUITION
-- DATABASE MIGRATION: 002
-- MODULE: FIND A TUTOR
-- FILE: 002_tutor_requests_upgrade.sql
-- ======================================================

USE better_result_home_tuition;

-- ======================================================
-- 1. UPGRADE EXISTING TUTOR REQUESTS TABLE
-- ======================================================

ALTER TABLE tutor_requests

    -- Student and academic information

    ADD COLUMN student_name VARCHAR(80)
        NULL DEFAULT NULL
        AFTER reference_code,

    ADD COLUMN student_class VARCHAR(50)
        NULL DEFAULT NULL
        AFTER student_name,

    ADD COLUMN board VARCHAR(30)
        NULL DEFAULT NULL
        AFTER student_class,

    ADD COLUMN subjects_json JSON
        NULL
        AFTER board,

    -- Tuition preferences

    ADD COLUMN tuition_type VARCHAR(30)
        NULL DEFAULT NULL
        AFTER subjects_json,

    ADD COLUMN preferred_tutor_gender VARCHAR(30)
        NULL DEFAULT NULL
        AFTER tuition_type,

    -- Parent and contact information

    ADD COLUMN parent_name VARCHAR(100)
        NULL DEFAULT NULL
        AFTER preferred_tutor_gender,

    ADD COLUMN mobile VARCHAR(10)
        NULL DEFAULT NULL
        AFTER parent_name,

    ADD COLUMN parent_email VARCHAR(191)
        NULL DEFAULT NULL
        AFTER mobile,

    -- Location information

    ADD COLUMN city VARCHAR(100)
        NULL DEFAULT NULL
        AFTER parent_email,

    ADD COLUMN state VARCHAR(100)
        NULL DEFAULT NULL
        AFTER city,

    ADD COLUMN area VARCHAR(150)
        NULL DEFAULT NULL
        AFTER state,

    ADD COLUMN pincode VARCHAR(6)
        NULL DEFAULT NULL
        AFTER area,

    -- Budget preference

    ADD COLUMN budget VARCHAR(50)
        NULL DEFAULT NULL
        AFTER pincode,

    -- Search and filtering indexes

    ADD INDEX idx_tutor_class (student_class),

    ADD INDEX idx_tutor_mode (tuition_type),

    ADD INDEX idx_tutor_city (city),

    ADD INDEX idx_tutor_mobile (mobile),

    ADD INDEX idx_tutor_pincode (pincode);


-- ======================================================
-- 2. VERIFY UPDATED TABLE COLUMNS
-- ======================================================

SHOW FULL COLUMNS FROM tutor_requests;


-- ======================================================
-- 3. VERIFY DATABASE INDEXES
-- ======================================================

SHOW INDEX FROM tutor_requests;


-- ======================================================
-- 4. VERIFY TOTAL TABLE COLUMNS
-- ======================================================

SELECT
    COUNT(*) AS total_columns
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'better_result_home_tuition'
AND TABLE_NAME = 'tutor_requests';


-- ======================================================
-- 5. VERIFY EXISTING TUTOR REQUEST RECORDS
-- ======================================================

SELECT
    COUNT(*) AS total_tutor_requests
FROM tutor_requests;


-- ======================================================
-- 6. VERIFY EXISTING CONTACT AND ADMIN RECORDS
-- ======================================================

SELECT
    'admins' AS table_name,
    COUNT(*) AS total_records
FROM admins

UNION ALL

SELECT
    'contact_inquiries',
    COUNT(*)
FROM contact_inquiries

UNION ALL

SELECT
    'tutor_requests',
    COUNT(*)
FROM tutor_requests;


-- ======================================================
-- END OF MIGRATION 002
-- ======================================================
