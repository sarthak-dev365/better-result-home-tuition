ALTER TABLE teacher_email_queue
 ADD COLUMN claimed_at DATETIME NULL,
 ADD COLUMN last_error VARCHAR(100) NULL,
 ADD COLUMN message_id VARCHAR(255) NULL;
