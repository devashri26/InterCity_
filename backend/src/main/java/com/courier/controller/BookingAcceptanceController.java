package com.courier.controller;

import com.courier.model.Courier;
import com.courier.model.User;
import com.courier.repository.UserRepository;
import com.courier.service.BookingAcceptanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * C15. Booking Acceptance, Timeout & Cancellation Controller
 */
@RestController
@RequestMapping("/api/bookings")
public class BookingAcceptanceController {

    @Autowired
    private BookingAcceptanceService bookingAcceptanceService;

    @Autowired
    private UserRepository userRepository;

    /**
     * Agent accepts booking within 5-minute window
     * POST /api/bookings/{trackingId}/accept
     */
    @PostMapping("/{trackingId}/accept")
    public ResponseEntity<?> acceptBooking(@PathVariable String trackingId) {
        try {
            String agentEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            User agent = userRepository.findByEmail(agentEmail)
                    .orElseThrow(() -> new RuntimeException("Agent not found"));

            // Verify agent has DELIVERY_AGENT role
            if (agent.getRole() != User.Role.DELIVERY_AGENT) {
                return ResponseEntity.status(403).body(Map.of(
                    "error", "Only delivery agents can accept bookings. Your role: " + agent.getRole()
                ));
            }

            Courier courier = bookingAcceptanceService.acceptBookingByAgent(trackingId, agentEmail, agent);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Booking accepted successfully");
            response.put("tracking_id", courier.getTrackingId());
            response.put("status", courier.getStatus());
            response.put("accepted_at", courier.getAcceptedAt());

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    /**
     * Customer cancels booking with refund calculation
     * POST /api/bookings/{trackingId}/cancel
     * Body: { "reason": "Changed my mind" }
     */
    @PostMapping("/{trackingId}/cancel")
    public ResponseEntity<?> cancelBooking(
            @PathVariable String trackingId,
            @RequestBody Map<String, String> body) {
        try {
            String reason = body.getOrDefault("reason", "Customer requested cancellation");

            Courier courier = bookingAcceptanceService.cancelBookingByCustomer(trackingId, reason);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Booking cancelled successfully");
            response.put("tracking_id", courier.getTrackingId());
            response.put("status", courier.getStatus());
            response.put("cancellation_fee", courier.getCancellationFee());
            response.put("refund_amount", courier.getPrice() - courier.getCancellationFee());
            response.put("refund_status", courier.getRefundStatus());

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    /**
     * Get booking status and acceptance window info
     * GET /api/bookings/{trackingId}/status
     */
    @GetMapping("/{trackingId}/status")
    public ResponseEntity<?> getBookingStatus(@PathVariable String trackingId) {
        try {
            // This should be in CourierService - for now returning from acceptance service call
            Map<String, Object> response = new HashMap<>();
            // Will integrate with courier fetching logic
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    /**
     * Mark agent started travel to pickup location
     * POST /api/bookings/{trackingId}/agent-started-travel
     */
    @PostMapping("/{trackingId}/agent-started-travel")
    public ResponseEntity<?> markAgentStartedTravel(@PathVariable String trackingId) {
        try {
            bookingAcceptanceService.markAgentStartedTravel(trackingId);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Agent travel status updated"
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    /**
     * Mark agent reached pickup location
     * POST /api/bookings/{trackingId}/agent-reached-pickup
     */
    @PostMapping("/{trackingId}/agent-reached-pickup")
    public ResponseEntity<?> markAgentReachedPickup(@PathVariable String trackingId) {
        try {
            bookingAcceptanceService.markAgentReachedPickup(trackingId);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Agent reached pickup location"
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    /**
     * Get cancellation fee for a booking
     * GET /api/bookings/{trackingId}/cancellation-fee
     */
    @GetMapping("/{trackingId}/cancellation-fee")
    public ResponseEntity<?> getCancellationFee(@PathVariable String trackingId) {
        try {
            // Will implement fee calculation logic
            Map<String, Object> response = new HashMap<>();
            response.put("tracking_id", trackingId);
            response.put("current_stage", "SEARCHING_FOR_AGENT");
            response.put("cancellation_fee", 0.0);
            response.put("refund_eligible", true);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }
}
