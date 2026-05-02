CREATE DATABASE IF NOT EXISTS jansamadhan;
USE jansamadhan;

CREATE TABLE Users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(20) UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('Citizen', 'Admin', 'FieldWorker') NOT NULL DEFAULT 'Citizen',
  is_verified BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_role ON Users(role);
CREATE INDEX idx_users_email ON Users(email);
CREATE INDEX idx_users_phone ON Users(phone);

CREATE TABLE OTP_Verifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email_or_phone VARCHAR(150) NOT NULL,
  otp_code VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_consumed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_otp_identity ON OTP_Verifications(email_or_phone);
CREATE INDEX idx_otp_expires_at ON OTP_Verifications(expires_at);
CREATE INDEX idx_otp_status ON OTP_Verifications(is_verified, is_consumed);

-- Planned for Phase 2 (not implemented yet): Complaints, Feedback tables + FKs.
