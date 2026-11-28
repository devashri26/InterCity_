package com.courier.util;

import com.courier.model.Courier;
import com.courier.model.User;
import com.courier.repository.CourierRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import java.util.List;

/**
 * Utility class for data cleanup operations
 * Handles safe deletion of pending courier bookings
 */
@Component
public class DataCleanupUtil {

    @Autowired
    private CourierRepository courierRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Delete all pending (BOOKED status) courier bookings for a specific email
     * @param email User email address
     * @return Number of bookings deleted
     */
    public int deletePendingBookingsForEmail(String email) {
        // Find user by email
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        // Find all BOOKED (pending) couriers for this user
        List<Courier> pendingBookings = courierRepository.findBySender(user);
        
        // Filter only BOOKED status (not accepted by agent)
        List<Courier> bookingsToDelete = pendingBookings.stream()
                .filter(c -> c.getStatus() == Courier.CourierStatus.BOOKED)
                .toList();

        int count = bookingsToDelete.size();
        
        if (count > 0) {
            System.out.println("Deleting " + count + " pending bookings for email: " + email);
            courierRepository.deleteAll(bookingsToDelete);
            System.out.println("Successfully deleted " + count + " bookings");
        } else {
            System.out.println("No pending bookings found for email: " + email);
        }

        return count;
    }

    /**
     * Get count of pending bookings for an email (without deleting)
     * @param email User email address
     * @return Number of pending bookings
     */
    public int getPendingBookingsCount(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        List<Courier> pendingBookings = courierRepository.findBySender(user);
        
        return (int) pendingBookings.stream()
                .filter(c -> c.getStatus() == Courier.CourierStatus.BOOKED)
                .count();
    }

    /**
     * Get list of pending bookings for an email (for preview before deletion)
     * @param email User email address
     * @return List of pending courier bookings
     */
    public List<Courier> getPendingBookingsList(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        List<Courier> pendingBookings = courierRepository.findBySender(user);
        
        return pendingBookings.stream()
                .filter(c -> c.getStatus() == Courier.CourierStatus.BOOKED)
                .toList();
    }
}
