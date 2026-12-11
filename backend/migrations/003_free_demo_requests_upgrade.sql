-- ======================================================
-- BETTER RESULT HOME TUITION
-- DATABASE MIGRATION 003
-- FREE DEMO REQUESTS UPGRADE
-- ======================================================
--
-- Purpose:
-- 1. Add structured free demo request fields.
-- 2. Preserve complete JSON form data.
-- 3. Improve admin search and filtering.
-- 4. Support preferred demo scheduling.
-- 5. Preserve existing database records.
--
-- IMPORTANT:
-- Execute this migration only once.
--
-- ======================================================


USE better_result_home_tuition;


-- ======================================================
-- PART 1: ADD STRUCTURED DATABASE COLUMNS
-- ======================================================

ALTER TABLE free_demo_requests

    -- --------------------------------------------------
    -- STUDENT INFORMATION
    -- --------------------------------------------------

    ADD COLUMN student_name
        VARCHAR(160) NULL DEFAULT NULL
        AFTER reference_code,

    ADD COLUMN student_mobile
        VARCHAR(10) NULL DEFAULT NULL
        AFTER student_name,

    ADD COLUMN student_email
        VARCHAR(191) NULL DEFAULT NULL
        AFTER student_mobile,

    ADD COLUMN student_gender
        VARCHAR(30) NULL DEFAULT NULL
        AFTER student_email,

    ADD COLUMN student_city
        VARCHAR(100) NULL DEFAULT NULL
        AFTER student_gender,


    -- --------------------------------------------------
    -- PARENT / GUARDIAN INFORMATION
    -- --------------------------------------------------

    ADD COLUMN parent_name
        VARCHAR(160) NULL DEFAULT NULL
        AFTER student_city,

    ADD COLUMN parent_mobile
        VARCHAR(10) NULL DEFAULT NULL
        AFTER parent_name,

    ADD COLUMN parent_email
        VARCHAR(191) NULL DEFAULT NULL
        AFTER parent_mobile,

    ADD COLUMN relationship
        VARCHAR(30) NULL DEFAULT NULL
        AFTER parent_email,

    ADD COLUMN preferred_contact
        VARCHAR(30) NULL DEFAULT NULL
        AFTER relationship,


    -- --------------------------------------------------
    -- ACADEMIC INFORMATION
    -- --------------------------------------------------

    ADD COLUMN student_class
        VARCHAR(50) NULL DEFAULT NULL
        AFTER preferred_contact,

    ADD COLUMN school_name
        VARCHAR(150) NULL DEFAULT NULL
        AFTER student_class,

    ADD COLUMN board
        VARCHAR(50) NULL DEFAULT NULL
        AFTER school_name,

    ADD COLUMN subjects_json
        JSON NULL
        AFTER board,


    -- --------------------------------------------------
    -- TUITION PREFERENCES
    -- --------------------------------------------------

    ADD COLUMN tuition_mode
        VARCHAR(30) NULL DEFAULT NULL
        AFTER subjects_json,

    ADD COLUMN tuition_type
        VARCHAR(50) NULL DEFAULT NULL
        AFTER tuition_mode,

    ADD COLUMN city
        VARCHAR(100) NULL DEFAULT NULL
        AFTER tuition_type,

    ADD COLUMN area
        VARCHAR(150) NULL DEFAULT NULL
        AFTER city,

    ADD COLUMN pincode
        VARCHAR(6) NULL DEFAULT NULL
        AFTER area,

    ADD COLUMN tutor_gender
        VARCHAR(30) NULL DEFAULT NULL
        AFTER pincode,

    ADD COLUMN weekly_frequency
        VARCHAR(30) NULL DEFAULT NULL
        AFTER tutor_gender,

    ADD COLUMN budget
        VARCHAR(50) NULL DEFAULT NULL
        AFTER weekly_frequency,


    -- --------------------------------------------------
    -- PREFERRED DEMO SCHEDULE
    -- --------------------------------------------------

    ADD COLUMN preferred_date
        DATE NULL DEFAULT NULL
        AFTER budget,

    ADD COLUMN preferred_time
        TIME NULL DEFAULT NULL
        AFTER preferred_date,

    ADD COLUMN demo_mode
        VARCHAR(30) NULL DEFAULT NULL
        AFTER preferred_time,


    -- --------------------------------------------------
    -- SEARCH AND FILTER INDEXES
    -- --------------------------------------------------

    ADD INDEX idx_demo_class (
        student_class
    ),

    ADD INDEX idx_demo_parent_mobile (
        parent_mobile
    ),

    ADD INDEX idx_demo_city (
        city
    ),

    ADD INDEX idx_demo_tuition_mode (
        tuition_mode
    ),

    ADD INDEX idx_demo_preferred_date (
        preferred_date
    ),

    ADD INDEX idx_demo_mode (
        demo_mode
    );



-- ======================================================
-- PART 2: VERIFY UPDATED TABLE STRUCTURE
-- ======================================================

SHOW FULL COLUMNS FROM free_demo_requests;


-- ======================================================
-- PART 3: VERIFY DATABASE INDEXES
-- ======================================================

SHOW INDEX FROM free_demo_requests;


-- ======================================================
-- PART 4: VERIFY FREE DEMO COLUMN COUNT
-- Expected: 31
-- ======================================================

SELECT COUNT(*) AS total_demo_columns

FROM information_schema.COLUMNS

WHERE TABLE_SCHEMA = 'better_result_home_tuition'

AND TABLE_NAME = 'free_demo_requests';



-- ======================================================
-- PART 5: VERIFY FREE DEMO INDEX COUNT
-- Expected: 10
-- ======================================================

SELECT COUNT(DISTINCT INDEX_NAME) AS total_demo_indexes

FROM information_schema.STATISTICS

WHERE TABLE_SCHEMA = 'better_result_home_tuition'

AND TABLE_NAME = 'free_demo_requests';



-- ======================================================
-- PART 6: VERIFY EXISTING RECORDS
-- ======================================================

SELECT 'admins' AS table_name,
       COUNT(*) AS total_records
FROM admins

UNION ALL

SELECT 'contact_inquiries', COUNT(*)
FROM contact_inquiries

UNION ALL

SELECT 'tutor_requests', COUNT(*)
FROM tutor_requests

UNION ALL

SELECT 'free_demo_requests', COUNT(*)
FROM free_demo_requests

UNION ALL

SELECT 'teacher_applications', COUNT(*)
FROM teacher_applications

UNION ALL

SELECT 'teacher_documents', COUNT(*)
FROM teacher_documents

UNION ALL

SELECT 'payments', COUNT(*)
FROM payments;



-- ======================================================
-- PART 7: VERIFY TOTAL DATABASE COLUMNS
-- Expected: 99
-- ======================================================

SELECT COUNT(*) AS total_database_columns

FROM information_schema.COLUMNS

WHERE TABLE_SCHEMA = 'better_result_home_tuition';



-- ======================================================
-- PART 8: VERIFY TOTAL DATABASE INDEXES
-- Expected: 37
-- ======================================================

SELECT COUNT(
    DISTINCT TABLE_NAME, INDEX_NAME
) AS total_database_indexes

FROM information_schema.STATISTICS

WHERE TABLE_SCHEMA = 'better_result_home_tuition';



-- ======================================================
-- END OF MIGRATION 003
-- ======================================================