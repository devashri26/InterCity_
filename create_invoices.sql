INSERT INTO invoices (courier_id, invoice_number, base_price, insurance_charge, discount_amount, tax_amount, total_amount, created_at)
VALUES 
  (1, 'INV-20240117-001', 100.00, 10.00, 0.00, 5.50, 115.50, NOW()),
  (2, 'INV-20240117-002', 110.00, 11.00, 0.00, 6.05, 127.05, NOW()),
  (3, 'INV-20240117-003', 80.00, 8.00, 0.00, 4.40, 92.40, NOW());

SELECT invoice_id, invoice_number, courier_id, total_amount FROM invoices;
