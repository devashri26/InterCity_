package com.courier.controller;

import com.courier.model.Courier;
import com.courier.util.DataCleanupUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Admin-only controller for data cleanup operations
 * These endpoints should only be accessible to ADMIN role
 */
@RestController
@RequestMapping("/api/admin/cleanup")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCleanupController {

    @Autowired
    private DataCleanupUtil dataCleanupUtil;

    /**
     * Preview pending bookings for an email without deleting
     * GET /api/admin/cleanup/pending-bookings?email=user@example.com
     * 
     * @param email User email address
     * @return List of pending bookings and count
     */
    @GetMapping("/pending-bookings")
    public ResponseEntity<?> getPendingBookings(@RequestParam String email) {
        try {
            List<Courier> bookings = dataCleanupUtil.getPendingBookingsList(email);
            int count = bookings.size();

            Map<String, Object> response = new HashMap<>();
            response.put("email", email);
            response.put("count", count);
            response.put("bookings", bookings.stream().map(c -> {
                Map<String, Object> booking = new HashMap<>();
                booking.put("courierId", c.getCourierId());
                booking.put("trackingId", c.getTrackingId());
                booking.put("status", c.getStatus());
                booking.put("destination", c.getDestination());
                booking.put("price", c.getPrice());
                booking.put("createdAt", c.getCreatedAt());
                return booking;
            }).toList());

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Get count of pending bookings for an email
     * GET /api/admin/cleanup/pending-count?email=user@example.com
     * 
     * @param email User email address
     * @return Count of pending bookings
     */
    @GetMapping("/pending-count")
    public ResponseEntity<?> getPendingCount(@RequestParam String email) {
        try {
            int count = dataCleanupUtil.getPendingBookingsCount(email);

            Map<String, Object> response = new HashMap<>();
            response.put("email", email);
            response.put("pendingCount", count);

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Delete all pending bookings for an email
     * POST /api/admin/cleanup/delete-pending?email=user@example.com
     * 
     * REQUIRES: Confirmation parameter to prevent accidental deletion
     * 
     * @param email User email address
     * @param confirm Confirmation flag (must be "true" to proceed)
     * @return Number of bookings deleted
     */
    @PostMapping("/delete-pending")
    public ResponseEntity<?> deletePendingBookings(
            @RequestParam String email,
            @RequestParam(required = false, defaultValue = "false") boolean confirm) {
        try {
            if (!confirm) {
                Map<String, Object> response = new HashMap<>();
                response.put("error", "Deletion requires confirmation");
                response.put("message", "Add parameter: confirm=true to proceed with deletion");
                response.put("email", email);
                response.put("instruction", "First use GET /api/admin/cleanup/pending-bookings to preview what will be deleted");
                return ResponseEntity.badRequest().body(response);
            }

            int deletedCount = dataCleanupUtil.deletePendingBookingsForEmail(email);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("email", email);
            response.put("deletedCount", deletedCount);
            response.put("message", "Successfully deleted " + deletedCount + " pending bookings");

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", true);
            error.put("message", e.getMessage());
            error.put("email", email);
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Safe deletion workflow:
     * 1. GET /api/admin/cleanup/pending-bookings?email=202301040213@mitaoe.ac.in
     *    - Preview what will be deleted
     * 2. POST /api/admin/cleanup/delete-pending?email=202301040213@mitaoe.ac.in&confirm=true
     *    - Confirm and delete
     */
}
