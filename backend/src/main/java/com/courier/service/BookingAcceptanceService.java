package com.courier.service;

import com.courier.model.Courier;
import com.courier.model.CancellationPolicy;
import com.courier.repository.CancellationPolicyRepository;
import com.courier.repository.CourierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * C15. Booking Acceptance Timeout, Refund & Cancellation Service
 * 
 * Handles:
 * - 5-minute acceptance window for agents
 * - Auto-expiration and refund on timeout
 * - Customer cancellation with configurable fees
 * - Race conditions and payment safety
 */
@Service
public class BookingAcceptanceService {

    @Autowired
    private CourierRepository courierRepository;

    @Autowired
    private CancellationPolicyRepository cancellationPolicyRepository;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private EmailService emailService;

    private static final int ACCEPTANCE_WINDOW_MINUTES = 5;
    private static final String LOCK_KEY = "booking_acceptance_lock";

    /**
     * Initialize booking with 5-minute acceptance window
     * Called when customer creates a booking
     */
    @Transactional
    public Courier initializeBookingWithAcceptanceWindow(Courier courier) {
        LocalDateTime now = LocalDateTime.now();
        courier.setBookedAt(now);
        courier.setStatus(Courier.CourierStatus.SEARCHING_FOR_AGENT);
        courier.setAcceptanceDeadline(now.plusMinutes(ACCEPTANCE_WINDOW_MINUTES));
        courier.setAcceptanceWindowExpired(false);
        
        courierRepository.save(courier);
        
        System.out.println("[BookingAcceptanceService] Booking initialized: " + courier.getTrackingId() + 
                " | Deadline: " + courier.getAcceptanceDeadline());
        
        return courier;
    }

    /**
     * Agent accepts booking within 5-minute window
     * Prevents race conditions: only one agent can accept
     */
    @Transactional
    public Courier acceptBookingByAgent(String trackingId, String agentEmail, com.courier.model.User agent) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // Thread-safe status check
        if (courier.getStatus() != Courier.CourierStatus.SEARCHING_FOR_AGENT) {
            throw new RuntimeException("Booking is no longer available. Status: " + courier.getStatus());
        }

        // Check if acceptance window has expired
        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(courier.getAcceptanceDeadline())) {
            throw new RuntimeException("Acceptance window has expired. No agents available.");
        }

        // Check if already assigned (race condition check)
        if (courier.getAssignedAgent() != null) {
            throw new RuntimeException("Booking already assigned to another agent");
        }

        // Assign agent and update status atomically
        courier.setAssignedAgent(agent);
        courier.setAcceptedAt(now);
        courier.setStatus(Courier.CourierStatus.AGENT_ASSIGNED);
        courier.setAcceptanceWindowExpired(false);

        courierRepository.save(courier);

        System.out.println("[BookingAcceptanceService] Agent accepted booking: " + trackingId + 
                " | Agent: " + agentEmail + " | Time: " + now);

        // Send confirmation email to customer
        try {
            String customerEmail = courier.getSender() != null ? courier.getSender().getEmail() : null;
            String agentName = agent != null ? agent.getName() : "Agent";
            if (customerEmail != null) {
                emailService.sendBookingAcceptedEmail(customerEmail, trackingId, agentName, agent.getPhone());
            }
        } catch (Exception e) {
            System.err.println("[BookingAcceptanceService] Failed to send acceptance email: " + e.getMessage());
        }

        return courier;
    }

    /**
     * Scheduled job: Check for expired bookings every 10 seconds
     * Triggers refund and status update if no agent accepted within 5 minutes
     */
    @Scheduled(fixedDelay = 10000, initialDelay = 30000) // Check every 10 seconds
    @Transactional
    public void handleExpiredBookings() {
        System.out.println("[BookingAcceptanceService] Running acceptance timeout check...");

        try {
            LocalDateTime now = LocalDateTime.now();

            // Find all bookings still in SEARCHING_FOR_AGENT status
            List<Courier> searchingBookings = courierRepository.findByStatus(Courier.CourierStatus.SEARCHING_FOR_AGENT);

            for (Courier courier : searchingBookings) {
                // Check if deadline has passed and not yet marked as expired
                if (courier.getAcceptanceDeadline() != null && 
                    now.isAfter(courier.getAcceptanceDeadline()) && 
                    !courier.getAcceptanceWindowExpired()) {

                    expireBooking(courier);
                }
            }
        } catch (Exception e) {
            System.err.println("[BookingAcceptanceService] Error in handleExpiredBookings: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Expire a booking: mark as REQUEST_EXPIRED and initiate refund
     * Prevents duplicate refunds using atomic status update
     */
    @Transactional
    private void expireBooking(Courier courier) {
        // Double-check status and window expiration flag atomically
        Courier fresh = courierRepository.findByTrackingId(courier.getTrackingId())
                .orElse(null);
        
        if (fresh == null || 
            fresh.getStatus() != Courier.CourierStatus.SEARCHING_FOR_AGENT ||
            fresh.getAcceptanceWindowExpired()) {
            return; // Already expired or no longer searching
        }

        // Mark as expired
        fresh.setStatus(Courier.CourierStatus.REQUEST_EXPIRED);
        fresh.setAcceptanceWindowExpired(true);

        // Initiate refund if payment was made
        if ("PAID".equals(fresh.getPaymentStatus())) {
            // For timeout: Full refund (no fee since agent never accepted)
            Double fullRefund = fresh.getPrice();
            initiateRefund(fresh, "No agent accepted within 5 minutes", fullRefund);
        } else if ("PENDING".equals(fresh.getPaymentStatus())) {
            // COD: No refund needed
            System.out.println("[BookingAcceptanceService] COD booking expired, no refund: " + fresh.getTrackingId());
        }

        courierRepository.save(fresh);

        System.out.println("[BookingAcceptanceService] Booking expired: " + fresh.getTrackingId());

        // Send expiry notification email
        try {
            String customerEmail = fresh.getSender() != null ? fresh.getSender().getEmail() : null;
            if (customerEmail != null) {
                emailService.sendBookingExpiredEmail(customerEmail, fresh.getTrackingId(), fresh.getPrice());
            }
        } catch (Exception e) {
            System.err.println("[BookingAcceptanceService] Failed to send expiry email: " + e.getMessage());
        }
    }

    /**
     * Customer cancellation with refund logic
     * 
     * Before Agent Accepts (SEARCHING_FOR_AGENT):
     *   - Cancellation Fee: FREE (₹0)
     *   - Refund: Full amount (if paid online)
     * 
     * After Agent Accepts (AGENT_ASSIGNED):
     *   - Cancellation Fee: Charged (per policy)
     *   - Refund: Price - Fee (if paid online)
     * 
     * Before Agent Starts Travel:
     *   - Cancellation Fee: Minimal
     *   - Refund: Price - Fee
     * 
     * During Travel / At Pickup:
     *   - Cancellation Fee: Higher
     *   - Refund: Price - Fee
     * 
     * After Pickup:
     *   - Cancellation: NOT ALLOWED
     */
    @Transactional
    public Courier cancelBookingByCustomer(String trackingId, String reason) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // Cannot cancel after pickup
        if (courier.getStatus() == Courier.CourierStatus.PICKED_UP ||
            courier.getStatus() == Courier.CourierStatus.IN_TRANSIT ||
            courier.getStatus() == Courier.CourierStatus.OUT_FOR_DELIVERY ||
            courier.getStatus() == Courier.CourierStatus.DELIVERED) {
            throw new RuntimeException("Cannot cancel after pickup. Please use return/reverse pickup service.");
        }

        // Cannot cancel if already cancelled or expired
        if (courier.getStatus() == Courier.CourierStatus.CUSTOMER_CANCELLED ||
            courier.getStatus() == Courier.CourierStatus.PLATFORM_CANCELLED) {
            throw new RuntimeException("Booking already cancelled");
        }

        // Calculate cancellation fee based on current stage
        Double cancellationFee = calculateCancellationFee(courier);
        courier.setCancellationFee(cancellationFee);

        // Update status
        courier.setStatus(Courier.CourierStatus.CUSTOMER_CANCELLED);

        // Calculate refund amount
        Double refundAmount = courier.getPrice() - cancellationFee;

        System.out.println("[BookingAcceptanceService] CANCELLATION INITIATED: " + trackingId);
        System.out.println("  Status: " + courier.getStatus());
        System.out.println("  Original Price: ₹" + courier.getPrice());
        System.out.println("  Cancellation Fee: ₹" + cancellationFee);
        System.out.println("  Refund Amount: ₹" + refundAmount);
        System.out.println("  Payment Status: " + courier.getPaymentStatus());

        // Initiate refund only for online payments (PAID status)
        if ("PAID".equals(courier.getPaymentStatus())) {
            if (refundAmount > 0) {
                initiateRefund(courier, reason, refundAmount);
            }
            courier.setRefundAmount(refundAmount);
            System.out.println("  Action: Online payment detected → Initiating refund of ₹" + refundAmount);
        } else if ("PENDING".equals(courier.getPaymentStatus())) {
            // COD: No refund needed
            System.out.println("  Action: COD payment → No refund (payment not received yet)");
        }

        courierRepository.save(courier);

        System.out.println("[BookingAcceptanceService] Cancellation completed: " + trackingId);

        // Send cancellation confirmation email
        try {
            String customerEmail = courier.getSender() != null ? courier.getSender().getEmail() : null;
            if (customerEmail != null) {
                emailService.sendCancellationConfirmationEmail(customerEmail, trackingId, 
                    cancellationFee, refundAmount, courier.getRefundStatus());
            }
        } catch (Exception e) {
            System.err.println("[BookingAcceptanceService] Failed to send cancellation email: " + e.getMessage());
        }

        return courier;
    }

    /**
     * Calculate cancellation fee based on booking stage
     * 
     * C15 Fee Rules:
     * 1. SEARCHING_FOR_AGENT: FREE - Full refund if paid online
     * 2. AGENT_ASSIGNED (but not started travel): CHARGE FEE - Remaining amount refunded
     * 3. AGENT_STARTED_TRAVEL: CHARGE FEE - Remaining amount refunded
     * 4. AGENT_REACHED_PICKUP: CHARGE FEE - Remaining amount refunded
     * 5. PICKED_UP or later: CANNOT CANCEL
     */
    private Double calculateCancellationFee(Courier courier) {
        CancellationPolicy policy = cancellationPolicyRepository.findByActiveTrue()
                .orElse(new CancellationPolicy());

        Double price = courier.getPrice() != null ? courier.getPrice() : 0.0;

        // Rule 1: If still searching for agent: NO FEE - Full refund for online payments
        if (courier.getStatus() == Courier.CourierStatus.SEARCHING_FOR_AGENT) {
            System.out.println("[CancellationLogic] Status: SEARCHING_FOR_AGENT → Fee: ₹0 (Free cancellation)");
            return 0.0;
        }

        // Rule 2: After agent assigned but before travelling
        if (courier.getStatus() == Courier.CourierStatus.AGENT_ASSIGNED) {
            if (courier.getAgentStartedTravelAt() == null) {
                Double fee = calculateFee(price, policy.getSearchingFeePercent(), policy.getSearchingFeeLumpsum());
                System.out.println("[CancellationLogic] Status: AGENT_ASSIGNED (not travelling) → Fee: ₹" + fee);
                return fee;
            }
        }

        // Rule 3: If agent started travelling to pickup
        if (courier.getAgentStartedTravelAt() != null && courier.getAgentReachedPickupAt() == null) {
            Double fee = calculateFee(price, policy.getTravellingFeePercent(), policy.getTravellingFeeLumpsum());
            System.out.println("[CancellationLogic] Status: AGENT_TRAVELLING → Fee: ₹" + fee);
            return fee;
        }

        // Rule 4: If agent reached pickup location
        if (courier.getAgentReachedPickupAt() != null) {
            Double fee = calculateFee(price, policy.getReachedFeePercent(), policy.getReachedFeeLumpsum());
            System.out.println("[CancellationLogic] Status: AGENT_REACHED_PICKUP → Fee: ₹" + fee);
            return fee;
        }

        return 0.0;
    }

    private Double calculateFee(Double price, Double percentFee, Double lumsumFee) {
        Double percentAmount = price * (percentFee / 100);
        return Math.max(percentAmount, lumsumFee);
    }

    /**
     * Initiate refund for online payments
     * Prevents duplicate refunds using idempotency check
     */
    @Transactional
    private void initiateRefund(Courier courier, String reason, Double refundAmount) {
        // Idempotency: Don't create duplicate refunds
        if (courier.getRefundStatus() != null && 
            (courier.getRefundStatus().equals("REFUND_INITIATED") || 
             courier.getRefundStatus().equals("REFUNDED"))) {
            System.out.println("[BookingAcceptanceService] Refund already initiated for: " + courier.getTrackingId());
            return;
        }

        // Skip if payment not made
        if (!"PAID".equals(courier.getPaymentStatus())) {
            System.out.println("[BookingAcceptanceService] Payment not PAID, skipping refund for: " + courier.getTrackingId());
            return;
        }

        // Skip if refund amount is 0 or negative
        if (refundAmount == null || refundAmount <= 0) {
            System.out.println("[BookingAcceptanceService] Refund amount is 0 or negative, skipping: " + courier.getTrackingId());
            return;
        }

        try {
            // Call payment service to process refund
            String refundId = paymentService.refundPayment(courier.getPaymentId(), refundAmount);

            courier.setRefundStatus("REFUND_INITIATED");
            courier.setRefundId(refundId);
            courier.setRefundAmount(refundAmount);
            courier.setRefundInitiatedAt(LocalDateTime.now());
            courier.setRefundReason(reason);

            courierRepository.save(courier);

            System.out.println("[BookingAcceptanceService] ✓ REFUND INITIATED: " + courier.getTrackingId() + 
                    " | Amount: ₹" + refundAmount + " | Refund ID: " + refundId + " | Reason: " + reason);

            // Send refund notification email
            try {
                String customerEmail = courier.getSender() != null ? courier.getSender().getEmail() : null;
                if (customerEmail != null) {
                    emailService.sendRefundInitiatedEmail(customerEmail, courier.getTrackingId(), 
                        refundAmount, refundId);
                }
            } catch (Exception e) {
                System.err.println("[BookingAcceptanceService] Failed to send refund email: " + e.getMessage());
            }

        } catch (Exception e) {
            courier.setRefundStatus("FAILED");
            System.err.println("[BookingAcceptanceService] ✗ REFUND FAILED: " + courier.getTrackingId() + 
                    " | Error: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Mark agent started travelling (for cancellation fee calculation)
     */
    @Transactional
    public void markAgentStartedTravel(String trackingId) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (courier.getAgentStartedTravelAt() == null) {
            courier.setAgentStartedTravelAt(LocalDateTime.now());
            courierRepository.save(courier);
            System.out.println("[BookingAcceptanceService] Agent started travel: " + trackingId);
        }
    }

    /**
     * Mark agent reached pickup location (for cancellation fee calculation)
     */
    @Transactional
    public void markAgentReachedPickup(String trackingId) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (courier.getAgentReachedPickupAt() == null) {
            courier.setAgentReachedPickupAt(LocalDateTime.now());
            courierRepository.save(courier);
            System.out.println("[BookingAcceptanceService] Agent reached pickup: " + trackingId);
        }
    }
}
