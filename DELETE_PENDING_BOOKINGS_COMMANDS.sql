-- ============================================================================
-- SQL COMMANDS TO DELETE PENDING BOOKINGS FOR: 202301040213@mitaoe.ac.in
-- ============================================================================
-- User ID: 1 (Preeti Koli)
-- ============================================================================

-- Step 1: PREVIEW - See what will be deleted
-- ============================================================================
SELECT 
    c.courierId,
    c.trackingId,
    c.status,
    c.paymentStatus,
    u.email,
    c.destination,
    c.price,
    c.createdAt
FROM couriers c 
JOIN users u ON c.sender_id = u.user_id 
WHERE u.user_id = 1 
AND c.status = 'BOOKED'
ORDER BY c.createdAt DESC;

-- Step 2: COUNT - How many will be deleted
-- ============================================================================
SELECT COUNT(*) as 'Total Pending Bookings to Delete'
FROM couriers c 
WHERE c.sender_id = 1 
AND c.status = 'BOOKED';

-- Step 3: DELETE - Remove all pending bookings
-- ============================================================================
DELETE FROM couriers 
WHERE sender_id = 1 
AND status = 'BOOKED';

-- Step 4: VERIFY - Confirm deletion was successful
-- ============================================================================
SELECT COUNT(*) as 'Remaining Bookings After Delete'
FROM couriers c 
WHERE c.sender_id = 1 
AND c.status = 'BOOKED';

-- ============================================================================
-- To run all these commands, copy and paste them into your MySQL terminal
-- ============================================================================
