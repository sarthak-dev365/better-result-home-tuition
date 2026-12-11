import "dotenv/config";

import { pool } from "../src/config/db.js";

// ======================================================
// BETTER RESULT HOME TUITION
// DATABASE INITIALIZATION SCRIPT
// ======================================================
//
// Purpose:
// 1. Create required database tables.
// 2. Preserve existing tables and records.
// 3. Support fresh database installations.
// 4. Maintain the latest baseline database schema.
//
// Existing database schema upgrades must be handled
// through separate SQL migration files.
//
// Baseline includes:
// 001_contact_inquiries_upgrade.sql
// 002_tutor_requests_upgrade.sql
// 003_free_demo_requests_upgrade.sql
// 004_teacher_applications_upgrade.sql
// 005_teacher_documents_cloudinary_upgrade.sql
//
// 006_razorpay_payments_upgrade.sql
// 007_admin_soft_delete.sql
// 008_single_admin_security.sql
// 009_business_settings_dynamic_fee.sql
//
// Expected baseline:
// Total tables  : 10
// Total columns : 196
// Total indexes : 68
//
// ======================================================

const sqls = [

  // ====================================================
  // TABLE 1: ADMINS
  // ====================================================

  `
  CREATE TABLE IF NOT EXISTS admins (

    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(120) NOT NULL,

    email VARCHAR(191) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    role ENUM(
      'super_admin',
      'admin',
      'staff'
    ) NOT NULL DEFAULT 'admin',

    is_active TINYINT(1) NOT NULL DEFAULT 1,

    session_version INT UNSIGNED NOT NULL DEFAULT 1,
    singleton_guard TINYINT GENERATED ALWAYS AS (1) STORED,
    UNIQUE KEY uq_admin_singleton (singleton_guard),
    last_login_at DATETIME NULL,

    created_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP
      ON UPDATE CURRENT_TIMESTAMP

  ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci
  `,


  // ====================================================
  // TABLE 2: CONTACT INQUIRIES
  // Migration: 001_contact_inquiries_upgrade.sql
  // ====================================================

  `
  CREATE TABLE IF NOT EXISTS contact_inquiries (
    deleted_at DATETIME NULL DEFAULT NULL,
    deleted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    delete_reason VARCHAR(500) NULL DEFAULT NULL,
    INDEX idx_contact_inquiries_deleted (deleted_at, id),


    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    reference_code VARCHAR(40) NOT NULL UNIQUE,

    name VARCHAR(80) NOT NULL,

    email VARCHAR(191) NULL DEFAULT NULL,

    phone VARCHAR(10) NOT NULL,

    enquiry VARCHAR(100) NOT NULL,

    student_class VARCHAR(50) NULL DEFAULT NULL,

    subject VARCHAR(150) NULL DEFAULT NULL,

    message TEXT NOT NULL,

    source ENUM(
      'contact_page',
      'homepage'
    ) NOT NULL DEFAULT 'contact_page',

    status ENUM(
      'new',
      'pending',
      'contacted',
      'in_progress',
      'approved',
      'rejected',
      'completed'
    ) NOT NULL DEFAULT 'new',

    created_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP
      ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_contact_created (created_at),

    INDEX idx_contact_status (status),

    INDEX idx_contact_source (source)

  ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci
  `,

// ======================================================
// END OF PART 1
// ======================================================


  // ====================================================
  // TABLE 3: TUTOR REQUESTS
  // Supports structured tutor request management
  // Migration: 002_tutor_requests_upgrade.sql
  // ====================================================

  `
  CREATE TABLE IF NOT EXISTS tutor_requests (
    deleted_at DATETIME NULL DEFAULT NULL,
    deleted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    delete_reason VARCHAR(500) NULL DEFAULT NULL,
    INDEX idx_tutor_requests_deleted (deleted_at, id),


    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    reference_code VARCHAR(40) NOT NULL UNIQUE,

    student_name VARCHAR(80) NULL DEFAULT NULL,

    student_class VARCHAR(50) NULL DEFAULT NULL,

    board VARCHAR(30) NULL DEFAULT NULL,

    subjects_json JSON NULL,

    tuition_type VARCHAR(30) NULL DEFAULT NULL,

    preferred_tutor_gender VARCHAR(30) NULL DEFAULT NULL,

    parent_name VARCHAR(100) NULL DEFAULT NULL,

    mobile VARCHAR(10) NULL DEFAULT NULL,

    parent_email VARCHAR(191) NULL DEFAULT NULL,

    city VARCHAR(100) NULL DEFAULT NULL,

    state VARCHAR(100) NULL DEFAULT NULL,

    area VARCHAR(150) NULL DEFAULT NULL,

    pincode VARCHAR(6) NULL DEFAULT NULL,

    budget VARCHAR(50) NULL DEFAULT NULL,

    payload_json JSON NOT NULL,

    status ENUM(
      'new',
      'pending',
      'contacted',
      'in_progress',
      'approved',
      'rejected',
      'completed'
    ) NOT NULL DEFAULT 'new',

    created_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP
      ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_tutor_created (created_at),

    INDEX idx_tutor_status (status),

    INDEX idx_tutor_class (student_class),

    INDEX idx_tutor_mode (tuition_type),

    INDEX idx_tutor_city (city),

    INDEX idx_tutor_mobile (mobile),

    INDEX idx_tutor_pincode (pincode)

  ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci
  `,

// ======================================================
// END OF PART 2
// ======================================================


  // ====================================================
  // TABLE 4: FREE DEMO REQUESTS
  // Supports complete multi-step free demo wizard
  // Migration: 003_free_demo_requests_upgrade.sql
  // ====================================================

  `
  CREATE TABLE IF NOT EXISTS free_demo_requests (
    deleted_at DATETIME NULL DEFAULT NULL,
    deleted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    delete_reason VARCHAR(500) NULL DEFAULT NULL,
    INDEX idx_free_demo_requests_deleted (deleted_at, id),


    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    reference_code VARCHAR(40) NOT NULL UNIQUE,


    -- ==================================================
    -- STUDENT INFORMATION
    -- ==================================================

    student_name VARCHAR(160) NULL DEFAULT NULL,

    student_mobile VARCHAR(10) NULL DEFAULT NULL,

    student_email VARCHAR(191) NULL DEFAULT NULL,

    student_gender VARCHAR(30) NULL DEFAULT NULL,

    student_city VARCHAR(100) NULL DEFAULT NULL,


    -- ==================================================
    -- PARENT / GUARDIAN INFORMATION
    -- ==================================================

    parent_name VARCHAR(160) NULL DEFAULT NULL,

    parent_mobile VARCHAR(10) NULL DEFAULT NULL,

    parent_email VARCHAR(191) NULL DEFAULT NULL,

    relationship VARCHAR(30) NULL DEFAULT NULL,

    preferred_contact VARCHAR(30) NULL DEFAULT NULL,


    -- ==================================================
    -- ACADEMIC INFORMATION
    -- ==================================================

    student_class VARCHAR(50) NULL DEFAULT NULL,

    school_name VARCHAR(150) NULL DEFAULT NULL,

    board VARCHAR(50) NULL DEFAULT NULL,

    subjects_json JSON NULL,


    -- ==================================================
    -- TUITION PREFERENCES
    -- ==================================================

    tuition_mode VARCHAR(30) NULL DEFAULT NULL,

    tuition_type VARCHAR(50) NULL DEFAULT NULL,

    city VARCHAR(100) NULL DEFAULT NULL,

    area VARCHAR(150) NULL DEFAULT NULL,

    pincode VARCHAR(6) NULL DEFAULT NULL,

    tutor_gender VARCHAR(30) NULL DEFAULT NULL,

    weekly_frequency VARCHAR(30) NULL DEFAULT NULL,

    budget VARCHAR(50) NULL DEFAULT NULL,


    -- ==================================================
    -- PREFERRED DEMO SCHEDULE
    -- ==================================================

    preferred_date DATE NULL DEFAULT NULL,

    preferred_time TIME NULL DEFAULT NULL,

    demo_mode VARCHAR(30) NULL DEFAULT NULL,


    -- ==================================================
    -- COMPLETE FORM PAYLOAD
    -- ==================================================

    payload_json JSON NOT NULL,


    -- ==================================================
    -- REQUEST STATUS MANAGEMENT
    -- ==================================================

    status ENUM(
      'new',
      'pending',
      'contacted',
      'in_progress',
      'approved',
      'rejected',
      'completed'
    ) NOT NULL DEFAULT 'new',


    -- ==================================================
    -- RECORD TIMESTAMPS
    -- ==================================================

    created_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP
      ON UPDATE CURRENT_TIMESTAMP,


    -- ==================================================
    -- SEARCH AND FILTER INDEXES
    -- ==================================================

    INDEX idx_demo_created (created_at),

    INDEX idx_demo_status (status),

    INDEX idx_demo_class (student_class),

    INDEX idx_demo_parent_mobile (parent_mobile),

    INDEX idx_demo_city (city),

    INDEX idx_demo_tuition_mode (tuition_mode),

    INDEX idx_demo_preferred_date (preferred_date),

    INDEX idx_demo_mode (demo_mode)

  ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci
  `,

// ======================================================
// END OF PART 3
// ======================================================


  // ====================================================
  // TABLE 5: TEACHER APPLICATIONS
  // Supports complete 8-step teacher registration
  // Supports structured teacher search and filtering
  // Migration: 004_teacher_applications_upgrade.sql
  // ====================================================

  `
  CREATE TABLE IF NOT EXISTS teacher_applications (
    deleted_at DATETIME NULL DEFAULT NULL,
    deleted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    delete_reason VARCHAR(500) NULL DEFAULT NULL,
    INDEX idx_teacher_applications_deleted (deleted_at, id),


    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    reference_code VARCHAR(40) NOT NULL UNIQUE,


    -- ==================================================
    -- PERSONAL & CONTACT INFORMATION
    -- ==================================================

    full_name VARCHAR(100) NULL DEFAULT NULL,

    gender VARCHAR(30) NULL DEFAULT NULL,

    mobile VARCHAR(10) NULL DEFAULT NULL,

    email VARCHAR(191) NULL DEFAULT NULL,

    city VARCHAR(100) NULL DEFAULT NULL,

    state VARCHAR(100) NULL DEFAULT NULL,

    pincode VARCHAR(6) NULL DEFAULT NULL,


    -- ==================================================
    -- EDUCATIONAL QUALIFICATION
    -- ==================================================

    qualification VARCHAR(50) NULL DEFAULT NULL,

    degree VARCHAR(150) NULL DEFAULT NULL,

    institution VARCHAR(200) NULL DEFAULT NULL,

    passing_year SMALLINT UNSIGNED NULL DEFAULT NULL,


    -- ==================================================
    -- TEACHING EXPERIENCE
    -- ==================================================

    experience_type VARCHAR(30) NULL DEFAULT NULL,

    experience_years TINYINT UNSIGNED NULL DEFAULT NULL,


    -- ==================================================
    -- TEACHING PREFERENCES
    -- ==================================================

    teaching_mode VARCHAR(30) NULL DEFAULT NULL,

    classes_json JSON NULL,

    subjects_json JSON NULL,

    boards_json JSON NULL,

    competitive_exams_json JSON NULL,


    -- ==================================================
    -- LOCATION & AVAILABILITY
    -- ==================================================

    preferred_areas VARCHAR(500) NULL DEFAULT NULL,

    available_days_json JSON NULL,

    preferred_time VARCHAR(30) NULL DEFAULT NULL,

    expected_fee VARCHAR(100) NULL DEFAULT NULL,


    -- ==================================================
    -- COMPLETE TEACHER APPLICATION PAYLOAD
    -- ==================================================

    payload_json JSON NOT NULL,


    -- ==================================================
    -- APPLICATION STATUS MANAGEMENT
    -- ==================================================

    status ENUM(
      'new',
      'pending',
      'contacted',
      'in_progress',
      'approved',
      'rejected',
      'completed'
    ) NOT NULL DEFAULT 'pending',


    -- ==================================================
    -- REGISTRATION PAYMENT STATUS
    -- ==================================================

    payment_status ENUM(
      'unpaid',
      'paid',
      'failed',
      'refunded'
    ) NOT NULL DEFAULT 'unpaid',

    registration_fee_paise INT UNSIGNED NOT NULL DEFAULT 50000,
    CONSTRAINT chk_application_registration_fee CHECK (registration_fee_paise BETWEEN 100 AND 100000000),


    -- ==================================================
    -- RECORD TIMESTAMPS
    -- ==================================================

    created_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP
      ON UPDATE CURRENT_TIMESTAMP,


    -- ==================================================
    -- EXISTING SEARCH INDEXES
    -- ==================================================

    INDEX idx_teacher_created (created_at),

    INDEX idx_teacher_status (status),


    -- ==================================================
    -- ADMIN SEARCH & FILTER INDEXES
    -- ==================================================

    INDEX idx_teacher_mobile (mobile),

    INDEX idx_teacher_email (email),

    INDEX idx_teacher_city (city),

    INDEX idx_teacher_pincode (pincode),

    INDEX idx_teacher_qualification (qualification),

    INDEX idx_teacher_experience (experience_years),

    INDEX idx_teacher_mode (teaching_mode),

    INDEX idx_teacher_payment_status (payment_status)

  ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci
  `,

// ======================================================
// END OF PART 4
// ======================================================


  // ====================================================
  // TABLE 6: TEACHER DOCUMENTS
  // Stores teacher document metadata
  // ====================================================

  `
  CREATE TABLE IF NOT EXISTS teacher_documents (

    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    application_id BIGINT UNSIGNED NOT NULL,

    document_type ENUM(
      'resume',
      'photo',
      'certificate'
    ) NOT NULL,

    original_name VARCHAR(255) NOT NULL,

    stored_name VARCHAR(255) NOT NULL,

    mime_type VARCHAR(100) NOT NULL,

    size_bytes BIGINT UNSIGNED NOT NULL,

    storage_provider ENUM('local','cloudinary') NOT NULL DEFAULT 'local',
    storage_status ENUM('local','uploading','uploaded','failed') NOT NULL DEFAULT 'local',
    cloudinary_asset_id VARCHAR(255) NULL DEFAULT NULL,
    cloudinary_public_id VARCHAR(255) NULL DEFAULT NULL,
    cloudinary_resource_type ENUM('image','raw','video') NULL DEFAULT NULL,
    cloudinary_delivery_type VARCHAR(30) NULL DEFAULT NULL,
    cloudinary_secure_url VARCHAR(2048) NULL DEFAULT NULL,
    cloudinary_version BIGINT UNSIGNED NULL DEFAULT NULL,
    cloudinary_format VARCHAR(30) NULL DEFAULT NULL,
    cloudinary_bytes BIGINT UNSIGNED NULL DEFAULT NULL,
    checksum_sha256 CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
    cloudinary_uploaded_at DATETIME NULL DEFAULT NULL,
    migrated_at DATETIME NULL DEFAULT NULL,
    storage_error VARCHAR(500) NULL DEFAULT NULL,


    created_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_teacher_document_app
      FOREIGN KEY (application_id)
      REFERENCES teacher_applications(id)
      ON DELETE CASCADE,

    INDEX idx_doc_app (application_id),
    UNIQUE INDEX uq_doc_cloudinary_asset_id (cloudinary_asset_id),
    INDEX idx_doc_cloudinary_public_id (cloudinary_public_id),
    INDEX idx_doc_storage_provider (storage_provider),
    INDEX idx_doc_storage_status (storage_status),
    INDEX idx_doc_checksum_sha256 (checksum_sha256)

  ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci
  `,


  // ====================================================
  // TABLE 7: PAYMENTS
  // Stores teacher registration payment records
  // ====================================================

  `
  CREATE TABLE IF NOT EXISTS payments (

    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    application_id BIGINT UNSIGNED NOT NULL,

    razorpay_order_id VARCHAR(100) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL UNIQUE,
    upi_reference VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NULL,
    verification_remark VARCHAR(500) NULL,
    verified_by BIGINT UNSIGNED NULL,
    UNIQUE INDEX uq_payment_upi_reference (upi_reference),

    razorpay_payment_id VARCHAR(100) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL UNIQUE,

    razorpay_signature VARCHAR(255) NULL,

    amount_paise INT UNSIGNED NOT NULL,

    currency CHAR(3) NOT NULL DEFAULT 'INR',
    payment_mode ENUM('live','test') NOT NULL DEFAULT 'live',

    status ENUM(
      'created',
      'paid',
      'failed',
      'refunded'
    ) NOT NULL DEFAULT 'created',

    gateway_status VARCHAR(30) NULL,
    payment_method VARCHAR(50) NULL,
    gateway_amount_paise INT UNSIGNED NULL,
    gateway_currency CHAR(3) NULL,
    verification_status ENUM('pending','verified','review_required') NOT NULL DEFAULT 'pending',
    paid_at DATETIME NULL,
    verified_at DATETIME NULL,
    last_reconciled_at DATETIME NULL,
    refunded_amount_paise INT UNSIGNED NOT NULL DEFAULT 0,
    refunded_at DATETIME NULL,
    failure_code VARCHAR(100) NULL,
    failure_reason VARCHAR(500) NULL,

    created_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
      DEFAULT CURRENT_TIMESTAMP
      ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_payment_app_restrict
      FOREIGN KEY (application_id)
      REFERENCES teacher_applications(id)
      ON DELETE RESTRICT ON UPDATE RESTRICT,

    INDEX idx_payment_mode (payment_mode),
    INDEX idx_payment_verification (verification_status),
    INDEX idx_payment_reconciliation (last_reconciled_at),
    INDEX idx_payment_paid_at (paid_at),
    INDEX idx_payment_status (status),

    INDEX idx_payment_app (application_id)

  ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci
  `,

  `CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT UNSIGNED NOT NULL,
    action VARCHAR(50) NOT NULL,
    resource VARCHAR(50) NOT NULL,
    record_id BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_actor (admin_id, created_at),
    INDEX idx_audit_target (resource, record_id),
    INDEX idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS business_settings (
    id TINYINT UNSIGNED NOT NULL DEFAULT 1,
    teacher_registration_fee_paise INT UNSIGNED NOT NULL DEFAULT 50000,
    teacher_registration_open TINYINT(1) NOT NULL DEFAULT 1,
    business_name VARCHAR(150) NOT NULL DEFAULT 'Better Result Home Tuition',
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
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT chk_business_settings_singleton CHECK (id = 1),
    CONSTRAINT chk_registration_fee_range CHECK (teacher_registration_fee_paise BETWEEN 100 AND 100000000)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS registration_fee_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    old_fee_paise INT UNSIGNED DEFAULT NULL,
    new_fee_paise INT UNSIGNED NOT NULL,
    changed_by BIGINT UNSIGNED DEFAULT NULL,
    change_reason VARCHAR(500) DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_fee_history_created (created_at),
    INDEX idx_fee_history_admin (changed_by),
    CONSTRAINT chk_new_registration_fee CHECK (new_fee_paise BETWEEN 100 AND 100000000)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

// ======================================================
// END OF PART 5
// ======================================================


// ======================================================
// EXPECTED DATABASE BASELINE
// ======================================================

const expectedSchema = [
  { table: "business_settings", columns: 18, indexes: 1 },
  { table: "registration_fee_history", columns: 6, indexes: 3 },
  { table: "admin_audit_logs", columns: 6, indexes: 4 },

  {
    table: "admins",
    columns: 11,
    indexes: 3,
  },

  {
    table: "contact_inquiries",
    columns: 16,
    indexes: 6,
  },

  {
    table: "tutor_requests",
    columns: 23,
    indexes: 10,
  },

  {
    table: "free_demo_requests",
    columns: 34,
    indexes: 11,
  },

  {
    table: "teacher_applications",
    columns: 33,
    indexes: 13,
  },

  {
    table: "teacher_documents",
    columns: 23,
    indexes: 7,
  },

  {
    table: "payments",
    columns: 26,
    indexes: 10,
  },

];


// ======================================================
// VERIFY DATABASE BASELINE
// ======================================================

async function verifyDatabaseSchema() {

  const results = [];

  for (const expected of expectedSchema) {

    const [columnRows] = await pool.execute(
      `
      SELECT COUNT(*) AS total
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = ?
      `,
      [expected.table]
    );

    const [indexRows] = await pool.execute(
      `
      SELECT COUNT(DISTINCT INDEX_NAME) AS total
      FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = ?
      `,
      [expected.table]
    );

    const actualColumns = Number(
      columnRows[0]?.total || 0
    );

    const actualIndexes = Number(
      indexRows[0]?.total || 0
    );

    const matchesBaseline =
      actualColumns === expected.columns &&
      actualIndexes === expected.indexes;

    results.push({

      table: expected.table,

      columns: actualColumns,

      expected_columns: expected.columns,

      indexes: actualIndexes,

      expected_indexes: expected.indexes,

      result: matchesBaseline
        ? "PASS"
        : "REVIEW",

    });

  }

  const totalColumns = results.reduce(
    (total, item) => total + item.columns,
    0
  );

  const totalIndexes = results.reduce(
    (total, item) => total + item.indexes,
    0
  );

  const allPassed = results.every(
    (item) => item.result === "PASS"
  );

  console.log("");
  console.log("==========================================");
  console.log(" DATABASE BASELINE COUNT VERIFICATION");
  console.log("==========================================");
  console.log("");

  console.table(results);

  console.log(
    "Total expected tables  : " +
    expectedSchema.length
  );

  console.log(
    "Total baseline columns : " +
    totalColumns
  );

  console.log(
    "Total baseline indexes : " +
    totalIndexes
  );

  console.log(
    "Baseline count result  : " +
    (allPassed ? "ALL PASSED" : "REVIEW REQUIRED")
  );

  console.log("");

  return allPassed;

}


// ======================================================
// DATABASE INITIALIZATION
// ======================================================

try {

  console.log("");
  console.log("==========================================");
  console.log(" BETTER RESULT HOME TUITION");
  console.log(" DATABASE INITIALIZATION");
  console.log(" BASELINE VERSION: 010");
  console.log("==========================================");
  console.log("");

  for (const sql of sqls) {

    await pool.query(sql);

    const tableName = sql.match(
      /CREATE TABLE IF NOT EXISTS\s+([a-z_]+)/i
    )?.[1];

    console.log(
      `[OK] ${tableName || "Database table"}: created or already exists.`
    );

  }

  const schemaVerified = await verifyDatabaseSchema();
  if (!schemaVerified) throw new Error("Schema mismatch; apply required migrations first.");
  const [checks] = await pool.query(`SELECT TABLE_NAME, CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA=DATABASE() AND CONSTRAINT_TYPE='CHECK' AND ENFORCED='YES'`);
  for (const [table, name] of [
    ["business_settings", "chk_business_settings_singleton"],
    ["business_settings", "chk_registration_fee_range"],
    ["registration_fee_history", "chk_new_registration_fee"],
    ["teacher_applications", "chk_application_registration_fee"]
  ]) {
    if (!checks.some(r => r.TABLE_NAME === table && r.CONSTRAINT_NAME === name)) throw new Error("Missing enforced constraint: " + name);
  }
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const [[settings]] = await c.query("SELECT id, teacher_registration_fee_paise FROM business_settings WHERE id=1 FOR UPDATE");
    const [[history]] = await c.query("SELECT COUNT(*) AS total FROM registration_fee_history");
    if (!settings) {
      const [[apps]] = await c.query("SELECT COUNT(*) AS total FROM teacher_applications");
      if (Number(history.total) || Number(apps.total)) throw new Error("Missing settings on existing database; manual review required.");
      await c.query("INSERT INTO business_settings(id) VALUES(1)");
      await c.query("INSERT INTO registration_fee_history(old_fee_paise,new_fee_paise,change_reason) VALUES(NULL,50000,'Initial registration fee from baseline 009')");
    } else if (!Number(history.total)) {
      throw new Error("Missing fee history; manual review required.");
    }
    await c.commit();
    console.log("[OK] Fee settings and history preserved or initialized.");
  } catch (e) {
    await c.rollback();
    throw e;
  } finally { c.release(); }
  console.log("[OK] Four named fee CHECK constraints enforced.");

  console.log("");
  console.log("==========================================");

  if (schemaVerified) {

    console.log(
      " Database initialization completed."
    );

    console.log(
      " Baseline column and index counts verified."
    );

  } else {

    console.warn(
      " Database initialized with schema count differences."
    );

    console.warn(
      " Review existing migrations before continuing."
    );

    process.exitCode = 1;

  }

  console.log(
    " Total table definitions: " + sqls.length
  );

  console.log(
    " Existing records were not dropped."
  );

  console.log(
    " Existing schema upgrades require migrations."
  );

  console.log("==========================================");
  console.log("");

} catch (error) {

  console.error("");
  console.error("Database initialization failed:");
  console.error(error.message);
  console.error("");

  process.exitCode = 1;

} finally {

  await pool.end();

}


// ======================================================
// END OF PART 6
// END OF DATABASE INITIALIZATION SCRIPT
// ======================================================
