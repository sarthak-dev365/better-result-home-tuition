CREATE TABLE IF NOT EXISTS teacher_email_queue (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 application_id BIGINT UNSIGNED NOT NULL,
 event_type ENUM('application','payment') NOT NULL,
 status ENUM('pending','sending','sent','failed') NOT NULL DEFAULT 'pending',
 attempts INT UNSIGNED NOT NULL DEFAULT 0,
 next_attempt_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 sent_at DATETIME NULL,
 UNIQUE KEY uq_teacher_email_event(application_id,event_type),
 KEY ix_teacher_email_pending(status,next_attempt_at)
);
