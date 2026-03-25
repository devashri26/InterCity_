package com.courier.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.courier.repository.CourierRepository;
import com.courier.model.Courier;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.*;

@Service
public class PaymentService {

    @Value("${razorpay.key.id:rzp_test_key}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret:rzp_test_secret}")
    private String razorpayKeySecret;

    @Autowired
    private CourierRepository courierRepository;

    /**
     * Create Razorpay order
     */
    public Map<String, Object> createRazorpayOrder(Long amount, String currency, String bookingId, String description) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // In production, use Razorpay SDK to create order
            // For now, generate a mock order ID
            String orderId = "order_" + System.currentTimeMillis();
            
            response.put("orderId", orderId);
            response.put("amount", amount);
            response.put("currency", currency);
            response.put("bookingId", bookingId);
            response.put("description", description);
            response.put("keyId", razorpayKeyId);
            
            return response;
        } catch (Exception e) {
            throw new RuntimeException("Failed to create Razorpay order: " + e.getMessage());
        }
    }

    /**
     * Verify Razorpay signature
     */
    public boolean verifyRazorpaySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            String expectedSignature = generateSignature(payload, razorpayKeySecret);
            return expectedSignature.equals(signature);
        } catch (Exception e) {
            throw new RuntimeException("Signature verification failed: " + e.getMessage());
        }
    }

    /**
     * Generate HMAC SHA256 signature
     */
    private String generateSignature(String payload, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec keySpec = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
        mac.init(keySpec);
        byte[] hash = mac.doFinal(payload.getBytes());
        
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }

    /**
     * Update booking payment status
     */
    public void updateBookingPaymentStatus(String bookingId, String paymentId, String status) {
        try {
            Optional<Courier> courier = courierRepository.findByTrackingId(bookingId);
            
            if (courier.isPresent()) {
                Courier c = courier.get();
                c.setPaymentId(paymentId);
                c.setPaymentStatus(status);
                c.setPaymentDate(new Date());
                
                // If payment is successful, update courier status to BOOKED
                if ("PAID".equals(status)) {
                    c.setStatus("BOOKED");
                }
                
                courierRepository.save(c);
            } else {
                throw new RuntimeException("Booking not found: " + bookingId);
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to update payment status: " + e.getMessage());
        }
    }

    /**
     * Get payment status
     */
    public Map<String, Object> getPaymentStatus(String bookingId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Courier> courier = courierRepository.findByTrackingId(bookingId);
            
            if (courier.isPresent()) {
                Courier c = courier.get();
                response.put("bookingId", bookingId);
                response.put("paymentStatus", c.getPaymentStatus());
                response.put("paymentId", c.getPaymentId());
                response.put("amount", c.getPrice());
                response.put("paymentDate", c.getPaymentDate());
                response.put("courierStatus", c.getStatus());
            } else {
                throw new RuntimeException("Booking not found: " + bookingId);
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to get payment status: " + e.getMessage());
        }
        
        return response;
    }

    /**
     * Get Razorpay public key ID
     */
    public String getRazorpayKeyId() {
        return razorpayKeyId;
    }
}
