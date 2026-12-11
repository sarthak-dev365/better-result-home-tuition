
-- ======================================================
-- BETTER RESULT HOME TUITION
-- DATABASE MIGRATION 004
-- TEACHER APPLICATIONS UPGRADE
-- ======================================================
--
-- Purpose:
-- 1. Add structured teacher application fields.
-- 2. Support admin search and filtering.
-- 3. Support future teacher matching.
-- 4. Preserve complete JSON application payload.
-- 5. Preserve existing records and relationships.
--
-- Execute this migration only once.
--
-- ======================================================

USE better_result_home_tuition;

-- ======================================================
-- UPGRADE TEACHER APPLICATIONS TABLE
-- ======================================================

ALTER TABLE teacher_applications

    -- ==================================================
    -- PERSONAL & CONTACT INFORMATION
    -- ==================================================

    ADD COLUMN full_name
        VARCHAR(100) NULL DEFAULT NULL
        AFTER reference_code,

    ADD COLUMN gender
        VARCHAR(30) NULL DEFAULT NULL
        AFTER full_name,

    ADD COLUMN mobile
        VARCHAR(10) NULL DEFAULT NULL
        AFTER gender,

    ADD COLUMN email
        VARCHAR(191) NULL DEFAULT NULL
        AFTER mobile,

    ADD COLUMN city
        VARCHAR(100) NULL DEFAULT NULL
        AFTER email,

    ADD COLUMN state
        VARCHAR(100) NULL DEFAULT NULL
        AFTER city,

    ADD COLUMN pincode
        VARCHAR(6) NULL DEFAULT NULL
        AFTER state,

    -- ==================================================
    -- EDUCATIONAL QUALIFICATION
    -- ==================================================

    ADD COLUMN qualification
        VARCHAR(50) NULL DEFAULT NULL
        AFTER pincode,

    ADD COLUMN degree
        VARCHAR(150) NULL DEFAULT NULL
        AFTER qualification,

    ADD COLUMN institution
        VARCHAR(200) NULL DEFAULT NULL
        AFTER degree,

    ADD COLUMN passing_year
        SMALLINT UNSIGNED NULL DEFAULT NULL
        AFTER institution,

    -- ==================================================
    -- TEACHING EXPERIENCE
    -- ==================================================

    ADD COLUMN experience_type
        VARCHAR(30) NULL DEFAULT NULL
        AFTER passing_year,

    ADD COLUMN experience_years
        TINYINT UNSIGNED NULL DEFAULT NULL
        AFTER experience_type,

    -- ==================================================
    -- TEACHING PREFERENCES
    -- ==================================================

    ADD COLUMN teaching_mode
        VARCHAR(30) NULL DEFAULT NULL
        AFTER experience_years,

    ADD COLUMN classes_json
        JSON NULL
        AFTER teaching_mode,

    ADD COLUMN subjects_json
        JSON NULL
        AFTER classes_json,

    ADD COLUMN boards_json
        JSON NULL
        AFTER subjects_json,

    ADD COLUMN competitive_exams_json
        JSON NULL
        AFTER boards_json,

    -- ==================================================
    -- LOCATION & AVAILABILITY
    -- ==================================================

    ADD COLUMN preferred_areas
        VARCHAR(500) NULL DEFAULT NULL
        AFTER competitive_exams_json,

    ADD COLUMN available_days_json
        JSON NULL
        AFTER preferred_areas,

    ADD COLUMN preferred_time
        VARCHAR(30) NULL DEFAULT NULL
        AFTER available_days_json,

    ADD COLUMN expected_fee
        VARCHAR(100) NULL DEFAULT NULL
        AFTER preferred_time,

    -- ==================================================
    -- ADMIN SEARCH & FILTER INDEXES
    -- ==================================================

    ADD INDEX idx_teacher_mobile (mobile),

    ADD INDEX idx_teacher_email (email),

    ADD INDEX idx_teacher_city (city),

    ADD INDEX idx_teacher_pincode (pincode),

    ADD INDEX idx_teacher_qualification (qualification),

    ADD INDEX idx_teacher_experience (experience_years),

    ADD INDEX idx_teacher_mode (teaching_mode),

    ADD INDEX idx_teacher_payment_status (payment_status);

-- ======================================================
-- VERIFY UPDATED TABLE STRUCTURE
-- ======================================================

SHOW FULL COLUMNS FROM teacher_applications;

SHOW INDEX FROM teacher_applications;

-- ======================================================
-- VERIFY COLUMN COUNT
-- ======================================================

SELECT COUNT(*) AS teacher_application_columns
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'teacher_applications';

-- ======================================================
-- VERIFY INDEX COUNT
-- ======================================================

SELECT COUNT(DISTINCT INDEX_NAME) AS teacher_application_indexes
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'teacher_applications';

-- ======================================================
-- VERIFY EXISTING RECORDS
-- ======================================================

SELECT COUNT(*) AS total_teacher_applications
FROM teacher_applications;

-- ======================================================
-- END OF MIGRATION 004
-- ======================================================
