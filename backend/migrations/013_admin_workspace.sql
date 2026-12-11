CREATE TABLE IF NOT EXISTS brht_directory (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, kind ENUM('teacher','student') NOT NULL,
 application_id BIGINT UNSIGNED NULL UNIQUE, name VARCHAR(160) NOT NULL, mobile VARCHAR(10) NOT NULL,
 email VARCHAR(191) NOT NULL DEFAULT '', city VARCHAR(100) NOT NULL DEFAULT '', subjects VARCHAR(500) NOT NULL DEFAULT '',
 notes VARCHAR(2000) NOT NULL DEFAULT '', status ENUM('active','inactive') NOT NULL DEFAULT 'active',
 deleted_at DATETIME NULL, delete_reason VARCHAR(500) NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX ix_directory(kind,deleted_at,id), FOREIGN KEY(application_id) REFERENCES teacher_applications(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS brht_assignments (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, teacher_id BIGINT UNSIGNED NOT NULL, student_id BIGINT UNSIGNED NOT NULL,
 subject VARCHAR(150) NOT NULL, start_date DATE NOT NULL, schedule VARCHAR(500) NOT NULL DEFAULT '',
 status ENUM('active','completed','cancelled') NOT NULL DEFAULT 'active', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(teacher_id) REFERENCES brht_directory(id), FOREIGN KEY(student_id) REFERENCES brht_directory(id), INDEX ix_assignment_teacher(teacher_id,status), INDEX ix_assignment_student(student_id,status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS brht_followups (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, resource VARCHAR(30) NOT NULL, record_id BIGINT UNSIGNED NOT NULL,
 note VARCHAR(2000) NOT NULL, due_date DATE NULL, admin_id BIGINT UNSIGNED NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX ix_followup(resource,record_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
