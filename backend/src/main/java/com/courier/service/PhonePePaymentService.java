package com.courier.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.google.gson.Gson;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.*;
import java.util.Base64;

@Service
public class PhonePePaymentService {

    @Value("${phonepe.merchant.id:MERCHANTID}")
    private String merchantId;

    @Value("${phonepe.api.key:API_KEY}")
    private String apiKey;

    @Value("${phonepe.api.index:1}")
    private String apiIndex;

    @Value("${phonepe.environment:SANDBOX}")
    private String environment;

    private static final String SANDBOX_URL = "https://api-sandbox.phonepe.com/apis/hermes";
    private static final String PRODUCTION_URL = "https://api.phonepe.com/apis/hermes";
    private static final Gson gson = new Gson();

    /**
     * Create PhonePe payment request
     */
    public Map<String, Object> createPhonePePayment(Long amount, String bookingId, String callbackUrl) {
        try {
            Map<String, Object> response = new HashMap<>();
            
            // Generate unique transaction ID
            String transactionId = "TXN_" + bookingId + "_" + System.currentTimeMillis();
            
            // Create request payload
            Map<String, Object> paymentPayload = new HashMap<>();
            paymentPayload.put("merchantId", merchantId);
            paymentPayload.put("merchantTransactionId", transactionId);
            paymentPayload.put("merchantUserId", bookingId);
            paymentPayload.put("amount", amount * 100); // Convert to paise
            paymentPayload.put("redirectUrl", callbackUrl);
            paymentPayload.put("redirectMode", "REDIRECT");
            paymentPayload.put("callbackUrl", callbackUrl);
            paymentPayload.put("mobileNumber", "9999999999");
            paymentPayload.put("paymentInstrument", new HashMap<String, String>() {{
                put("type", "PAY_PAGE");
            }});

            // Encode payload
            String encodedPayload = Base64.getEncoder().encodeToString(gson.toJson(paymentPayload).getBytes());
            
            // Generate checksum
            String checksum = generateChecksum(encodedPayload + "/pg/v1/pay", apiKey);
            
            response.put("success", true);
            response.put("transactionId", transactionId);
            response.put("merchantId", merchantId);
            response.put("amount", amount);
            response.put("bookingId", bookingId);
            response.put("environment", environment);
            response.put("paymentUrl", getPaymentUrl(encodedPayload, checksum));
            
            return response;
        } catch (Exception e) {
            throw new RuntimeException("Failed to create PhonePe payment: " + e.getMessage());
        }
    }

    /**
     * Verify PhonePe payment
     */
    public boolean verifyPhonePePayment(String transactionId, String merchantTransactionId, String checksum) {
        try {
            String payload = "/pg/v1/status/" + merchantId + "/" + merchantTransactionId;
            String expectedChecksum = generateChecksum(payload, apiKey);
            return expectedChecksum.equals(checksum);
        } catch (Exception e) {
            throw new RuntimeException("PhonePe verification failed: " + e.getMessage());
        }
    }

    /**
     * Generate SHA256 checksum
     */
    private String generateChecksum(String payload, String key) throws Exception {
        String input = payload + key;
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec keySpec = new SecretKeySpec(input.getBytes(), "HmacSHA256");
        mac.init(keySpec);
        byte[] hash = mac.doFinal(new byte[0]);
        
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }

    /**
     * Get payment URL based on environment
     */
    private String getPaymentUrl(String encodedPayload, String checksum) {
        String baseUrl = "SANDBOX".equals(environment) ? SANDBOX_URL : PRODUCTION_URL;
        return baseUrl + "/pg/v1/pay?X-VERIFY=" + checksum + "&payload=" + encodedPayload;
    }

    /**
     * Get PhonePe payment status
     */
    public Map<String, Object> getPaymentStatus(String merchantTransactionId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // In production, call PhonePe API to get status
            // For now, return mock response
            response.put("success", true);
            response.put("merchantTransactionId", merchantTransactionId);
            response.put("status", "COMPLETED");
            response.put("amount", 0);
            
            return response;
        } catch (Exception e) {
            throw new RuntimeException("Failed to get payment status: " + e.getMessage());
        }
    }
}
