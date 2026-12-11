ALTER TABLE payments
 MODIFY razorpay_order_id VARCHAR(100) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
 ADD COLUMN upi_reference VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NULL,
 ADD COLUMN verification_remark VARCHAR(500) NULL,
 ADD COLUMN verified_by BIGINT UNSIGNED NULL,
 ADD UNIQUE INDEX uq_payment_upi_reference (upi_reference);
