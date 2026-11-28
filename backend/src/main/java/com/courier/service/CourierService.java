package com.courier.service;

import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.courier.dto.CourierRequest;
import com.courier.dto.FareCalculationRequest;
import com.courier.dto.FareEstimateResponse;
import com.courier.model.Courier;
import com.courier.model.TrackingHistory;
import com.courier.model.User;
import com.courier.repository.CourierRepository;
import com.courier.repository.TrackingRepository;
import com.courier.repository.UserRepository;

@Service
public class CourierService {

    @Autowired private CourierRepository courierRepository;
    @Autowired private TrackingRepository trackingRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private EmailService emailService;
    @Autowired private WhatsAppService whatsAppService;
    @Autowired private InvoiceService invoiceService;
    @Autowired private BookingAcceptanceService bookingAcceptanceService;

    public Courier createCourier(CourierRequest req, String senderEmail) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Courier courier = new Courier();
        courier.setSender(sender);
        courier.setReceiverName(req.getReceiverName());
        courier.setReceiverPhone(req.getReceiverPhone());
        courier.setPickupAddress(req.getPickupAddress());
        courier.setDestination(req.getDestination());
        courier.setParcelType(req.getParcelType());
        courier.setWeight(req.getWeight());
        courier.setCouponCode(req.getCouponCode());
        courier.setDiscountAmount(req.getDiscountAmount());
        
        // Calculate dynamic price based on weight, distance, speed, and surge
        Double distance = req.getDistance() != null ? req.getDistance() : 0.0;
        courier.setDistance(distance);
        
        FareCalculationRequest fareReq = new FareCalculationRequest(
            req.getWeight(),
            distance,
            req.getParcelType(),
            req.getDeliverySpeed(),
            req.getIsFragile()
        );
        FareEstimateResponse fare = calculateDynamicFare(fareReq);
        courier.setPrice(fare.getTotalPrice());
        courier.setDeliverySpeed(fare.getDeliverySpeed());
        courier.setSurgeMultiplier(fare.getSurgeMultiplier());
        courier.setIsFragile(Boolean.TRUE.equals(req.getIsFragile()));
        
        courier.setTrackingId("TRK" + UUID.randomUUID().toString().substring(0, 7).toUpperCase());
        
        // Set initial payment status to PENDING (payment required)
        courier.setPaymentStatus("PENDING");
        
        // Set initial status to BOOKED (payment not yet made)
        courier.setStatus(Courier.CourierStatus.BOOKED);
        
        courierRepository.save(courier);

        // Automatically generate invoice for the courier
        try {
            invoiceService.generateInvoice(
                courier.getCourierId(),
                fare.getBasePrice(),
                courier.getInsuranceCharge() != null ? courier.getInsuranceCharge() : 0.0,
                courier.getDiscountAmount(), // Pass discount from request
                fare.getTotalPrice() * 0.05 // 5% tax
            );
        } catch (Exception e) {
            System.err.println("[CourierService] Warning: Failed to generate invoice: " + e.getMessage());
        }

        // Initial tracking entry
        TrackingHistory history = new TrackingHistory();
        history.setTrackingId(courier.getTrackingId());
        history.setLocation(req.getPickupAddress());
        history.setStatus(Courier.CourierStatus.BOOKED);
        trackingRepository.save(history);

        return courier;
    }

    public Courier getByTrackingId(String trackingId) {
        return courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found"));
    }

    public Courier getByTrackingIdAndSenderEmailIgnoreCase(String trackingId, String email) {
        String t = trackingId != null ? trackingId.trim() : null;
        String e = email != null ? email.trim() : null;
        return courierRepository.findByTrackingIdIgnoreCaseAndSender_EmailIgnoreCase(t, e)
                .orElseThrow(() -> new RuntimeException("Access denied or courier not found"));
    }

    public List<Courier> getAllCouriers() {
        return courierRepository.findAll();
    }

    public List<Courier> getMyCouriers(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return courierRepository.findBySender(user);
    }

    public Courier updateStatus(String trackingId, String status, String location) {
        Courier courier = getByTrackingId(trackingId);
        Courier.CourierStatus nextStatus = Courier.CourierStatus.valueOf(status.toUpperCase());
        courier.setStatus(nextStatus);
        
        // Capture timestamps for activity timeline
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        courier.setUpdatedAt(now);
        
        switch(nextStatus) {
            case PICKED_UP:
                courier.setPickedUpAt(now);
                break;
            case IN_TRANSIT:
                courier.setInTransitAt(now);
                break;
            case OUT_FOR_DELIVERY:
                courier.setOutForDeliveryAt(now);
                break;
            case DELIVERED:
                courier.setDeliveredAt(now);
                break;
            default:
                break;
        }

        String currentOtp = courier.getDeliveryOtp();
        boolean otpMissing = (currentOtp == null || currentOtp.trim().isEmpty());
        if (nextStatus == Courier.CourierStatus.OUT_FOR_DELIVERY && otpMissing) {
            String otp = String.valueOf((int) (Math.random() * 9000) + 1000);
            courier.setDeliveryOtp(otp);
            System.out.println("[updateStatus] Generated deliveryOtp for trackingId=" + trackingId + " otp=" + otp);
            // Send OTP via WhatsApp to receiver
            whatsAppService.sendOtpMessage(
                courier.getReceiverPhone(), courier.getReceiverName(), trackingId, otp);
        }

        courierRepository.save(courier);

        TrackingHistory history = new TrackingHistory();
        history.setTrackingId(trackingId);
        history.setLocation(location);
        history.setStatus(courier.getStatus());
        trackingRepository.save(history);

        // Send WhatsApp status update to sender and receiver
        String senderPhone = courier.getSender() != null ? courier.getSender().getPhone() : null;
        whatsAppService.sendStatusUpdate(
            trackingId, courier.getReceiverName(),
            senderPhone, courier.getReceiverPhone(),
            status, location);

        return courier;
    }

    public List<Courier> getAvailableCouriers() {
        // C15. Include both BOOKED (old) and SEARCHING_FOR_AGENT (new acceptance window)
        List<Courier> booked = courierRepository.findByStatus(Courier.CourierStatus.BOOKED);
        List<Courier> searching = courierRepository.findByStatus(Courier.CourierStatus.SEARCHING_FOR_AGENT);
        booked.addAll(searching);
        return booked;
    }

    public Courier acceptCourier(String trackingId, String agentEmail) {
        Courier courier = getByTrackingId(trackingId);
        // C15. Allow accepting both BOOKED and SEARCHING_FOR_AGENT bookings
        if (courier.getStatus() != Courier.CourierStatus.BOOKED && 
            courier.getStatus() != Courier.CourierStatus.SEARCHING_FOR_AGENT) {
            throw new RuntimeException("Courier is no longer available");
        }
        User agent = userRepository.findByEmail(agentEmail)
                .orElseThrow(() -> new RuntimeException("Agent not found"));
        courier.setAssignedAgent(agent);
        courier.setStatus(Courier.CourierStatus.PICKED_UP);
        courierRepository.save(courier);

        TrackingHistory history = new TrackingHistory();
        history.setTrackingId(trackingId);
        history.setLocation(courier.getPickupAddress());
        history.setStatus(Courier.CourierStatus.PICKED_UP);
        trackingRepository.save(history);

        // Notify sender and receiver on pickup
        String senderPhone = courier.getSender() != null ? courier.getSender().getPhone() : null;
        whatsAppService.sendStatusUpdate(
            trackingId, courier.getReceiverName(),
            senderPhone, courier.getReceiverPhone(),
            "PICKED_UP", courier.getPickupAddress());

        return courier;
    }

    public List<Courier> getAgentCouriers(String agentEmail) {
        User agent = userRepository.findByEmail(agentEmail)
                .orElseThrow(() -> new RuntimeException("Agent not found"));
        return courierRepository.findByAssignedAgent(agent);
    }

    public void generateOtp(String trackingId) {
        Courier courier = getByTrackingId(trackingId);
        String currentOtp = courier.getDeliveryOtp();
        boolean otpMissing = (currentOtp == null || currentOtp.trim().isEmpty());
        if (!otpMissing) {
            // OTP already exists; do not overwrite.
            System.out.println("[generateOtp] skipping generation (already exists) trackingId=" + trackingId);
            return;
        }

        String otp = String.valueOf((int) (Math.random() * 9000) + 1000);
        courier.setDeliveryOtp(otp);
        courierRepository.save(courier);

        // OTP is generated and stored, but we intentionally do not email it.
        // The customer can view the OTP directly on the tracking page.
        System.out.println("[generateOtp] trackingId=" + trackingId + " deliveryOtp=" + otp);
    }

    public Courier confirmDelivery(String trackingId, String otp) {
        Courier courier = getByTrackingId(trackingId);
        String expectedOtp = courier.getDeliveryOtp();
        if (otp == null || expectedOtp == null || !otp.equals(expectedOtp)) {
            throw new RuntimeException("Invalid OTP");
        }
        courier.setOtpVerified(true);
        courier.setStatus(Courier.CourierStatus.DELIVERED);
        courierRepository.save(courier);

        TrackingHistory history = new TrackingHistory();
        history.setTrackingId(trackingId);
        history.setLocation(courier.getDestination());
        history.setStatus(Courier.CourierStatus.DELIVERED);
        trackingRepository.save(history);

        return courier;
    }

    public Courier markDeliveryFailed(String trackingId, String reason, String location) {
        Courier courier = getByTrackingId(trackingId);
        int attempts = courier.getDeliveryAttempts() + 1;
        courier.setDeliveryAttempts(attempts);
        courier.setFailureReason(reason != null ? reason : "Receiver unavailable");

        Courier.CourierStatus newStatus = (attempts >= 3)
                ? Courier.CourierStatus.RETURNED_TO_ORIGIN
                : Courier.CourierStatus.FAILED_ATTEMPT;
        courier.setStatus(newStatus);
        courierRepository.save(courier);

        TrackingHistory history = new TrackingHistory();
        history.setTrackingId(trackingId);
        history.setLocation((location != null ? location : "Delivery point") + " - Failed: " + courier.getFailureReason() + " (Attempt " + attempts + "/3)");
        history.setStatus(newStatus);
        trackingRepository.save(history);

        String senderPhone = courier.getSender() != null ? courier.getSender().getPhone() : null;
        whatsAppService.sendStatusUpdate(
                trackingId, courier.getReceiverName(),
                senderPhone, courier.getReceiverPhone(),
                newStatus.name(), "Delivery attempt " + attempts + " failed: " + courier.getFailureReason()
        );

        return courier;
    }

    public Courier rescheduleDelivery(String trackingId, String newSlot, String alternateAddress) {
        Courier courier = getByTrackingId(trackingId);
        courier.setStatus(Courier.CourierStatus.RESCHEDULED);
        courier.setRescheduledSlot(newSlot != null ? newSlot : "Next business day");
        if (alternateAddress != null && !alternateAddress.trim().isEmpty()) {
            courier.setAlternateAddress(alternateAddress);
        }
        courierRepository.save(courier);

        TrackingHistory history = new TrackingHistory();
        history.setTrackingId(trackingId);
        history.setLocation("Delivery Rescheduled: " + courier.getRescheduledSlot());
        history.setStatus(Courier.CourierStatus.RESCHEDULED);
        trackingRepository.save(history);

        return courier;
    }

    public FareEstimateResponse calculateDynamicFare(FareCalculationRequest req) {
        Double weight = req.getWeight() != null ? req.getWeight() : 0.0;
        Double distance = req.getDistance() != null ? req.getDistance() : 0.0;
        String speed = (req.getDeliverySpeed() != null && !req.getDeliverySpeed().trim().isEmpty())
                ? req.getDeliverySpeed().toUpperCase() : "STANDARD";
        boolean isFragile = Boolean.TRUE.equals(req.getIsFragile());

        double basePrice = 20.0;
        double weightCost = getWeightCost(weight);
        double distanceCost = distance * 5.0;

        // Subtotal before dynamic surge and urgency
        double subtotal = basePrice + weightCost + distanceCost;

        // Peak hour surge calculation (8am-11am or 5pm-9pm)
        java.time.LocalTime now = java.time.LocalTime.now();
        int hour = now.getHour();
        boolean isPeak = (hour >= 8 && hour < 11) || (hour >= 17 && hour < 21);
        double surgeMultiplier = isPeak ? 1.25 : 1.0;
        String peakReason = isPeak ? "Peak rush hour surge (1.25x applied)" : "Normal standard traffic rates";

        double surgedSubtotal = subtotal * surgeMultiplier;
        double surgeAmount = Math.round((surgedSubtotal - subtotal) * 100.0) / 100.0;

        // Urgency / Delivery speed multiplier
        double urgencyCost = 0.0;
        if ("EXPRESS".equals(speed)) {
            urgencyCost = Math.max(30.0, subtotal * 0.40); // 40% express charge
        } else if ("SAME_DAY".equals(speed)) {
            urgencyCost = Math.max(20.0, subtotal * 0.20); // 20% same-day charge
        }

        // Fragile care packaging charge
        double fragileCost = isFragile ? 25.0 : 0.0;

        double total = Math.round(surgedSubtotal + urgencyCost + fragileCost);

        FareEstimateResponse resp = new FareEstimateResponse();
        resp.setBasePrice(basePrice);
        resp.setWeightCost(weightCost);
        resp.setDistanceCost(Math.round(distanceCost * 100.0) / 100.0);
        resp.setSurgeMultiplier(surgeMultiplier);
        resp.setSurgeAmount(surgeAmount);
        resp.setUrgencyCost(Math.round(urgencyCost * 100.0) / 100.0);
        resp.setFragileCost(fragileCost);
        resp.setTotalPrice(total);
        resp.setPeakHour(isPeak);
        resp.setPeakReason(peakReason);
        resp.setDeliverySpeed(speed);
        return resp;
    }

    private double calculatePrice(Double weight, Double distance) {
        if (weight == null || weight.isNaN() || weight <= 0) weight = 0.0;
        if (distance == null || distance.isNaN() || distance <= 0) distance = 0.0;
        
        // Base price: ₹20
        double basePrice = 20.0;
        
        // Weight cost based on weight category
        double weightCost = getWeightCost(weight);
        
        // Distance charge: ₹5 per km
        double distanceCharge = distance * 5;
        
        // Total price: Base + Weight + Distance
        return basePrice + weightCost + distanceCharge;
    }
    
    private double getWeightCost(Double weight) {
        if (weight == null || weight <= 0) return 0.0;
        
        // Weight categories
        if (weight <= 0.5) return 20.0;      // Light: ₹20
        if (weight <= 1) return 30.0;        // Medium: ₹30
        if (weight <= 2) return 50.0;        // Heavy: ₹50
        if (weight <= 5) return 80.0;        // Very Heavy: ₹80
        return 100.0 + (weight - 5) * 10;    // Extra Heavy: ₹100 + ₹10 per kg above 5kg
    }

    /**
     * C15. Activate acceptance window after payment succeeds
     * Called by PaymentController after successful payment verification
     */
    @Transactional
    public Courier activateAcceptanceWindow(String trackingId) {
        Courier courier = getByTrackingId(trackingId);
        
        // Initialize acceptance window
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        courier.setBookedAt(now);
        courier.setAcceptanceDeadline(now.plusMinutes(5));
        courier.setStatus(Courier.CourierStatus.SEARCHING_FOR_AGENT);
        courier.setAcceptanceWindowExpired(false);
        
        courierRepository.save(courier);
        
        System.out.println("[CourierService] Acceptance window activated: " + trackingId + 
                " | Deadline: " + courier.getAcceptanceDeadline());
        
        return courier;
    }
}
