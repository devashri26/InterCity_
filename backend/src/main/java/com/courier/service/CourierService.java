package com.courier.service;

import com.courier.dto.CourierRequest;
import com.courier.model.Courier;
import com.courier.model.TrackingHistory;
import com.courier.model.User;
import com.courier.repository.CourierRepository;
import com.courier.repository.TrackingRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class CourierService {

    @Autowired private CourierRepository courierRepository;
    @Autowired private TrackingRepository trackingRepository;
    @Autowired private UserRepository userRepository;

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
        
        // Calculate price based on weight and distance
        Double distance = req.getDistance() != null ? req.getDistance() : 0.0;
        Double price = calculatePrice(req.getWeight(), distance);
        courier.setPrice(price);
        
        courier.setTrackingId("TRK" + UUID.randomUUID().toString().substring(0, 7).toUpperCase());
        
        // Set initial payment status to PENDING (payment required)
        courier.setPaymentStatus("PENDING");
        
        courierRepository.save(courier);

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
        courier.setStatus(Courier.CourierStatus.valueOf(status.toUpperCase()));
        courierRepository.save(courier);

        TrackingHistory history = new TrackingHistory();
        history.setTrackingId(trackingId);
        history.setLocation(location);
        history.setStatus(courier.getStatus());
        trackingRepository.save(history);

        return courier;
    }

    public List<Courier> getAvailableCouriers() {
        return courierRepository.findByStatus(Courier.CourierStatus.BOOKED);
    }

    public Courier acceptCourier(String trackingId, String agentEmail) {
        Courier courier = getByTrackingId(trackingId);
        if (courier.getStatus() != Courier.CourierStatus.BOOKED) {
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

        return courier;
    }

    public List<Courier> getAgentCouriers(String agentEmail) {
        User agent = userRepository.findByEmail(agentEmail)
                .orElseThrow(() -> new RuntimeException("Agent not found"));
        return courierRepository.findByAssignedAgent(agent);
    }

    public String generateOtp(String trackingId) {
        Courier courier = getByTrackingId(trackingId);
        String otp = String.valueOf((int)(Math.random() * 9000) + 1000);
        courier.setDeliveryOtp(otp);
        courierRepository.save(courier);
        return otp;
    }

    public Courier confirmDelivery(String trackingId, String otp) {
        Courier courier = getByTrackingId(trackingId);
        if (!otp.equals(courier.getDeliveryOtp())) {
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

    private double calculatePrice(Double weight, Double distance) {
        if (weight == null || weight <= 0) weight = 0.0;
        if (distance == null || distance <= 0) distance = 0.0;
        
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
}
