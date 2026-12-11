-- ======================================================
-- BETTER RESULT HOME TUITION
-- DATABASE MIGRATION 005
-- TEACHER DOCUMENTS CLOUDINARY STORAGE UPGRADE
-- ======================================================
--
-- Purpose:
-- 1. Support secure Cloudinary document storage.
-- 2. Preserve existing local document records.
-- 3. Store Cloudinary asset metadata.
-- 4. Support document migration and retry tracking.
-- 5. Support document integrity verification.
-- 6. Support future authorized admin document access.
--
-- Execute this migration only once.
--
-- ======================================================

USE better_result_home_tuition;


-- ======================================================
-- UPGRADE TEACHER DOCUMENTS TABLE
-- ======================================================

ALTER TABLE teacher_documents

    -- ==================================================
    -- STORAGE PROVIDER
    -- ==================================================

    ADD COLUMN storage_provider
        ENUM(
            'local',
            'cloudinary'
        )
        NOT NULL DEFAULT 'local'
        AFTER size_bytes,

    ADD COLUMN storage_status
        ENUM(
            'local',
            'uploading',
            'uploaded',
            'failed'
        )
        NOT NULL DEFAULT 'local'
        AFTER storage_provider,


    -- ==================================================
    -- CLOUDINARY ASSET IDENTIFICATION
    -- ==================================================

    ADD COLUMN cloudinary_asset_id
        VARCHAR(255) NULL DEFAULT NULL
        AFTER storage_status,

    ADD COLUMN cloudinary_public_id
        VARCHAR(255) NULL DEFAULT NULL
        AFTER cloudinary_asset_id,

    ADD COLUMN cloudinary_resource_type
        ENUM(
            'image',
            'raw',
            'video'
        )
        NULL DEFAULT NULL
        AFTER cloudinary_public_id,

    ADD COLUMN cloudinary_delivery_type
        VARCHAR(30) NULL DEFAULT NULL
        AFTER cloudinary_resource_type,


    -- ==================================================
    -- CLOUDINARY ASSET METADATA
    -- ==================================================

    ADD COLUMN cloudinary_secure_url
        VARCHAR(2048) NULL DEFAULT NULL
        AFTER cloudinary_delivery_type,

    ADD COLUMN cloudinary_version
        BIGINT UNSIGNED NULL DEFAULT NULL
        AFTER cloudinary_secure_url,

    ADD COLUMN cloudinary_format
        VARCHAR(30) NULL DEFAULT NULL
        AFTER cloudinary_version,

    ADD COLUMN cloudinary_bytes
        BIGINT UNSIGNED NULL DEFAULT NULL
        AFTER cloudinary_format,


    -- ==================================================
    -- DOCUMENT INTEGRITY
    -- ==================================================

    ADD COLUMN checksum_sha256
        CHAR(64)
        CHARACTER SET ascii
        COLLATE ascii_bin
        NULL DEFAULT NULL
        AFTER cloudinary_bytes,


    -- ==================================================
    -- CLOUD UPLOAD AND MIGRATION TRACKING
    -- ==================================================

    ADD COLUMN cloudinary_uploaded_at
        DATETIME NULL DEFAULT NULL
        AFTER checksum_sha256,

    ADD COLUMN migrated_at
        DATETIME NULL DEFAULT NULL
        AFTER cloudinary_uploaded_at,

    ADD COLUMN storage_error
        VARCHAR(500) NULL DEFAULT NULL
        AFTER migrated_at,


    -- ==================================================
    -- RECORD TIMESTAMP
    -- ==================================================

    ADD COLUMN updated_at
        DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
        AFTER created_at,


    -- ==================================================
    -- CLOUDINARY SEARCH AND MANAGEMENT INDEXES
    -- ==================================================

    ADD UNIQUE INDEX
        uq_doc_cloudinary_asset_id (
            cloudinary_asset_id
        ),

    ADD INDEX idx_doc_cloudinary_public_id (
        cloudinary_public_id
    ),

    ADD INDEX idx_doc_storage_provider (
        storage_provider
    ),

    ADD INDEX idx_doc_storage_status (
        storage_status
    ),

    ADD INDEX idx_doc_checksum_sha256 (
        checksum_sha256
    );


-- ======================================================
-- VERIFY UPDATED TABLE STRUCTURE
-- ======================================================

SHOW FULL COLUMNS FROM teacher_documents;


-- ======================================================
-- VERIFY TABLE INDEXES
-- ======================================================

SHOW INDEX FROM teacher_documents;


-- ======================================================
-- VERIFY COLUMN COUNT
-- ======================================================

SELECT COUNT(*) AS teacher_document_columns
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'teacher_documents';


-- ======================================================
-- VERIFY INDEX COUNT
-- ======================================================

SELECT COUNT(DISTINCT INDEX_NAME)
    AS teacher_document_indexes
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'teacher_documents';


-- ======================================================
-- VERIFY EXISTING DOCUMENT RECORDS
-- ======================================================

SELECT
    id,
    application_id,
    document_type,
    storage_provider,
    storage_status,
    size_bytes
FROM teacher_documents
ORDER BY id;


-- ======================================================
-- VERIFY STORAGE DISTRIBUTION
-- ======================================================

SELECT
    storage_provider,
    storage_status,
    COUNT(*) AS total_documents,
    SUM(size_bytes) AS total_bytes
FROM teacher_documents
GROUP BY
    storage_provider,
    storage_status;


-- ======================================================
-- END OF MIGRATION 005
-- ======================================================