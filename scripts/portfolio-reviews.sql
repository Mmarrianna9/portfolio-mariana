CREATE DATABASE IF NOT EXISTS portfolio_mariana CHARACTER SET utf8mb4;
CREATE TABLE IF NOT EXISTS portfolio_mariana.reviews (
  id CHAR(36) PRIMARY KEY,
  receipt CHAR(64) NOT NULL UNIQUE,
  author VARCHAR(50) NOT NULL,
  body VARCHAR(1500) NOT NULL,
  state ENUM('pending','published','rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  decided_at TIMESTAMP NULL,
  INDEX moderation (state,created_at)
);
