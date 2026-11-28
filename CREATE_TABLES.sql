-- ============================================================================
-- C4, C5, C6 Features - Database Migration Script
-- Run this in your MySQL database to create the required tables
-- ============================================================================

-- C4 - Address Book Table
CREATE TABLE IF NOT EXISTS saved_addresses (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  phone_number VARCHAR(20),
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_user (user_id),
  KEY idx_default (is_default)
);

-- C5 - Invoice Table
CREATE TABLE IF NOT EXISTS invoices (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  courier_id BIGINT NOT NULL,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  tracking_id VARCHAR(50),
  base_price DECIMAL(10,2),
  insurance_charge DECIMAL(10,2),
  discount_amount DECIMAL(10,2),
  tax_amount DECIMAL(10,2),
  total_amount DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (courier_id) REFERENCES courier(courier_id) ON DELETE CASCADE,
  KEY idx_courier (courier_id),
  KEY idx_invoice_number (invoice_number),
  KEY idx_tracking (tracking_id)
);

-- C6 - Return Request Table
CREATE TABLE IF NOT EXISTS return_requests (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  customer_id BIGINT NOT NULL,
  tracking_id VARCHAR(50),
  return_reason VARCHAR(255) NOT NULL,
  return_notes TEXT,
  return_pickup_address VARCHAR(500) NOT NULL,
  status VARCHAR(50) DEFAULT 'REQUESTED',
  approval_remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_customer (customer_id),
  KEY idx_tracking (tracking_id),
  KEY idx_status (status)
);

-- ============================================================================
-- Verify tables were created
-- ============================================================================
-- SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
-- WHERE TABLE_SCHEMA = 'courier_db' 
-- AND TABLE_NAME IN ('saved_addresses', 'invoices', 'return_requests');

-- ============================================================================
-- If you need to drop tables (for cleanup), use:
-- ============================================================================
-- DROP TABLE IF EXISTS return_requests;
-- DROP TABLE IF EXISTS invoices;
-- DROP TABLE IF EXISTS saved_addresses;
