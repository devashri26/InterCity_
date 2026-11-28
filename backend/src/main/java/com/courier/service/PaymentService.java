package com.courier.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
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

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Autowired
    private CourierRepository courierRepository;

    /**
     * Create a real Razorpay order via SDK
     */
    public Map<String, Object> createRazorpayOrder(Long amount, String currency, String bookingId, String description) {
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject options = new JSONObject();
            options.put("amount", amount);          // already in paise from frontend
            options.put("currency", currency != null ? currency : "INR");
            options.put("receipt", bookingId);
            options.put("notes", new JSONObject().put("bookingId", bookingId).put("description", description));

            Order order = client.orders.create(options);

            Map<String, Object> response = new HashMap<>();
            response.put("orderId", order.get("id"));
            response.put("amount", order.get("amount"));
            response.put("currency", order.get("currency"));
            response.put("bookingId", bookingId);
            response.put("keyId", razorpayKeyId);
            return response;
        } catch (Exception e) {
            throw new RuntimeException("Failed to create Razorpay order: " + e.getMessage());
        }
    }

    /**
     * Verify Razorpay HMAC-SHA256 signature
     */
    public boolean verifyRazorpaySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            String expectedSignature = generateHmac(payload, razorpayKeySecret);
            return expectedSignature.equals(signature);
        } catch (Exception e) {
            throw new RuntimeException("Signature verification failed: " + e.getMessage());
        }
    }

    private String generateHmac(String payload, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes("UTF-8"), "HmacSHA256"));
        byte[] hash = mac.doFinal(payload.getBytes("UTF-8"));
        StringBuilder sb = new StringBuilder();
        for (byte b : hash) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    /**
     * Update booking payment status in DB
     */
    public void updateBookingPaymentStatus(String bookingId, String paymentId, String status) {
        Optional<Courier> optional = courierRepository.findByTrackingId(bookingId);
        if (optional.isEmpty()) {
            throw new RuntimeException("Booking not found: " + bookingId);
        }
        Courier c = optional.get();
        c.setPaymentId(paymentId);
        c.setPaymentStatus(status);
        c.setPaymentDate(new Date());
        if ("PAID".equals(status)) {
            c.setStatus("BOOKED");
        }
        courierRepository.save(c);
    }

    public Map<String, Object> getPaymentStatus(String bookingId) {
        Optional<Courier> optional = courierRepository.findByTrackingId(bookingId);
        if (optional.isEmpty()) {
            throw new RuntimeException("Booking not found: " + bookingId);
        }
        Courier c = optional.get();
        Map<String, Object> response = new HashMap<>();
        response.put("bookingId", bookingId);
        response.put("paymentStatus", c.getPaymentStatus());
        response.put("paymentId", c.getPaymentId());
        response.put("amount", c.getPrice());
        response.put("paymentDate", c.getPaymentDate());
        response.put("courierStatus", c.getStatus());
        return response;
    }

    public String getRazorpayKeyId() {
        return razorpayKeyId;
    }

    /**
     * Initiate refund for a Razorpay payment
     * @param paymentId Razorpay payment ID
     * @param amount Amount to refund in paise
     * @return Refund ID from Razorpay
     */
    public String refundPayment(String paymentId, Double amount) {
        try {
            if (paymentId == null || paymentId.isEmpty()) {
                throw new RuntimeException("Payment ID is required for refund");
            }

            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            
            // Convert to paise (₹1 = 100 paise)
            Long amountInPaise = (long) (amount * 100);

            JSONObject options = new JSONObject();
            options.put("amount", amountInPaise);
            options.put("speed", "normal"); // normal or optimized

            com.razorpay.Refund refund = client.payments.refund(paymentId, options);

            String refundId = refund.get("id").toString();
            System.out.println("[PaymentService] Refund created: " + refundId + " | Amount: ₹" + amount);

            return refundId;
        } catch (Exception e) {
            System.err.println("[PaymentService] Refund failed: " + e.getMessage());
            throw new RuntimeException("Failed to process refund: " + e.getMessage());
        }
    }

    /**
     * Get refund status from Razorpay
     */
    public Map<String, Object> getRefundStatus(String refundId) {
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            com.razorpay.Refund refund = client.refunds.fetch(refundId);

            Map<String, Object> response = new HashMap<>();
            response.put("refundId", refund.get("id"));
            response.put("status", refund.get("status")); // processed, partial, pending, failed, etc.
            response.put("amount", refund.get("amount"));
            response.put("createdAt", refund.get("created_at"));

            return response;
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch refund status: " + e.getMessage());
        }
    }
}
