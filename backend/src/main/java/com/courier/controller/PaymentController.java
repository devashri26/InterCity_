package com.courier.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.courier.service.PaymentService;
import com.courier.service.CourierService;
import com.courier.dto.PaymentRequest;
import com.courier.dto.PaymentVerifyRequest;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private CourierService courierService;

    /**
     * Create Razorpay order
     */
    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody PaymentRequest request) {
        try {
            Map<String, Object> response = paymentService.createRazorpayOrder(
                request.getAmount(),
                request.getCurrency(),
                request.getBookingId(),
                request.getDescription()
            );
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Verify Razorpay payment
     */
    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody PaymentVerifyRequest request) {
        try {
            boolean isValid = paymentService.verifyRazorpaySignature(
                request.getRazorpay_order_id(),
                request.getRazorpay_payment_id(),
                request.getRazorpay_signature()
            );

            if (isValid) {
                // Update booking payment status
                paymentService.updateBookingPaymentStatus(
                    request.getBookingId(),
                    request.getRazorpay_payment_id(),
                    "PAID"
                );

                // Activate acceptance window after successful payment
                courierService.activateAcceptanceWindow(request.getBookingId());

                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Payment verified successfully");
                response.put("paymentId", request.getRazorpay_payment_id());
                return ResponseEntity.ok(response);
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Payment verification failed");
                return ResponseEntity.badRequest().body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Process Cash on Delivery payment
     */
    @PostMapping("/cod")
    public ResponseEntity<?> processCOD(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("COD Request received: " + request);
            
            String bookingId = (String) request.get("bookingId");
            Object amountObj = request.get("amount");
            
            if (bookingId == null || bookingId.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "bookingId is required");
                return ResponseEntity.badRequest().body(error);
            }
            
            if (amountObj == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "amount is required");
                return ResponseEntity.badRequest().body(error);
            }
            
            Double amount = ((Number) amountObj).doubleValue();

            paymentService.updateBookingPaymentStatus(
                bookingId,
                "COD-" + System.currentTimeMillis(),
                "PENDING"
            );

            // Activate acceptance window for COD bookings
            courierService.activateAcceptanceWindow(bookingId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "COD payment recorded");
            response.put("paymentMethod", "COD");
            response.put("amount", amount);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            System.err.println("COD Error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Get payment status
     */
    @GetMapping("/status/{bookingId}")
    public ResponseEntity<?> getPaymentStatus(@PathVariable String bookingId) {
        try {
            Map<String, Object> status = paymentService.getPaymentStatus(bookingId);
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Get Razorpay public key
     */
    @GetMapping("/razorpay-key")
    public ResponseEntity<?> getRazorpayKey() {
        try {
            Map<String, String> response = new HashMap<>();
            response.put("key", paymentService.getRazorpayKeyId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
