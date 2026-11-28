-- ============================================================================
-- SQL COMMANDS TO DELETE PENDING BOOKINGS (Handling Foreign Keys)
-- For: 202301040213@mitaoe.ac.in (user_id = 1)
-- ============================================================================

-- Step 1: COUNT pending bookings
SELECT COUNT(*) as 'Total Pending Bookings' 
FROM couriers 
WHERE sender_id = 1 AND status = 'BOOKED';

-- Step 2: Get list of courier IDs to delete
SELECT courierId FROM couriers 
WHERE sender_id = 1 AND status = 'BOOKED';

-- Step 3: Delete related invoices first (due to foreign key)
DELETE FROM invoices 
WHERE courier_id IN (
    SELECT courier_id FROM couriers 
    WHERE sender_id = 1 AND status = 'BOOKED'
);

-- Step 4: Delete related tracking history
DELETE FROM tracking_history 
WHERE courier_id IN (
    SELECT courier_id FROM couriers 
    WHERE sender_id = 1 AND status = 'BOOKED'
);

-- Step 5: Delete related delivery stops (if any)
DELETE FROM delivery_stops 
WHERE parent_courier_id IN (
    SELECT courier_id FROM couriers 
    WHERE sender_id = 1 AND status = 'BOOKED'
);

-- Step 6: Delete the courier bookings
DELETE FROM couriers 
WHERE sender_id = 1 AND status = 'BOOKED';

-- Step 7: VERIFY - Confirm deletion was successful
SELECT COUNT(*) as 'Remaining Pending Bookings' 
FROM couriers 
WHERE sender_id = 1 AND status = 'BOOKED';

-- ============================================================================
-- Summary: This will delete 11 pending bookings and all related records
-- ============================================================================
