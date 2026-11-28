-- ============================================================================
-- QUICK FIX: Manually Create Invoices for Testing
-- Run this SQL to create invoices for all existing couriers
-- ============================================================================

USE courier_db;

-- ============================================================================
-- Check which couriers need invoices
-- ============================================================================
SELECT c.courier_id, c.tracking_id, c.price, i.id as invoice_id
FROM courier c
LEFT JOIN invoices i ON c.courier_id = i.courier_id
WHERE c.status IN ('PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED')
AND i.id IS NULL;

-- ============================================================================
-- CREATE INVOICES FOR ALL COURIERS THAT DON'T HAVE ONE
-- ============================================================================

-- For courier_id = 3 (the one you're testing)
INSERT INTO invoices (courier_id, invoice_number, tracking_id, base_price, insurance_charge, discount_amount, tax_amount, total_amount, created_at)
SELECT 
  c.courier_id,
  CONCAT('INV-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', LPAD(c.courier_id, 3, '0')),
  c.tracking_id,
  c.price * 0.8 as base_price,  -- 80% is base
  c.price * 0.1 as insurance_charge,  -- 10% insurance
  0 as discount_amount,
  c.price * 0.1 * 0.05 as tax_amount,  -- 5% tax on total
  c.price as total_amount,
  NOW()
FROM courier c
LEFT JOIN invoices i ON c.courier_id = i.courier_id
WHERE c.courier_id = 3
AND i.id IS NULL;

-- ============================================================================
-- OR: Create invoices for ALL couriers without one
-- ============================================================================
-- Uncomment below to create for all couriers

/*
INSERT INTO invoices (courier_id, invoice_number, tracking_id, base_price, insurance_charge, discount_amount, tax_amount, total_amount, created_at)
SELECT 
  c.courier_id,
  CONCAT('INV-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', LPAD(c.courier_id, 3, '0')),
  c.tracking_id,
  c.price * 0.8 as base_price,
  c.price * 0.1 as insurance_charge,
  0 as discount_amount,
  c.price * 0.1 * 0.05 as tax_amount,
  c.price as total_amount,
  NOW()
FROM courier c
LEFT JOIN invoices i ON c.courier_id = i.courier_id
WHERE i.id IS NULL;
*/

-- ============================================================================
-- VERIFY: Check invoices were created
-- ============================================================================
SELECT i.id, i.courier_id, i.invoice_number, i.total_amount, c.tracking_id
FROM invoices i
JOIN courier c ON i.courier_id = c.courier_id
ORDER BY i.created_at DESC
LIMIT 10;

-- ============================================================================
-- VERIFY: Check if courier 3 now has an invoice
-- ============================================================================
SELECT i.* FROM invoices i WHERE i.courier_id = 3;
