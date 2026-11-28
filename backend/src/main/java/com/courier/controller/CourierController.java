package com.courier.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.courier.dto.CourierRequest;
import com.courier.model.Courier;
import com.courier.service.CourierService;

@RestController
@RequestMapping("/api/courier")
public class CourierController {

    @Autowired private CourierService courierService;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CourierRequest req, Authentication auth) {
        try {
            if (auth == null || auth.getName() == null) {
                return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
            }
            return ResponseEntity.ok(courierService.createCourier(req, auth.getName()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(400).body(Map.of("message", e.getMessage() != null ? e.getMessage() : "Booking failed"));
        }
    }

    @PostMapping("/calculate-fare")
    public ResponseEntity<com.courier.dto.FareEstimateResponse> calculateFare(@RequestBody com.courier.dto.FareCalculationRequest req) {
        return ResponseEntity.ok(courierService.calculateDynamicFare(req));
    }

    @PostMapping("/reschedule")
    public ResponseEntity<Courier> reschedule(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(courierService.rescheduleDelivery(
                body.get("trackingId"), body.get("rescheduledSlot"), body.get("alternateAddress")));
    }

    @GetMapping("/{trackingId}")
    public ResponseEntity<Courier> getByTracking(@PathVariable String trackingId) {
        return ResponseEntity.ok(courierService.getByTrackingId(trackingId));
    }

    @GetMapping
    public ResponseEntity<List<Courier>> getAll() {
        return ResponseEntity.ok(courierService.getAllCouriers());
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyCouriers(org.springframework.security.core.Authentication auth) {
        try {
            if (auth == null || auth.getName() == null) {
                return ResponseEntity.status(401).body(Map.of("message", "Unauthorized - Please login"));
            }
            List<Courier> couriers = courierService.getMyCouriers(auth.getName());
            return ResponseEntity.ok(couriers);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(400).body(Map.of("message", e.getMessage() != null ? e.getMessage() : "Failed to fetch couriers"));
        }
    }

    @GetMapping("/{trackingId}/otp")
    public ResponseEntity<Map<String, String>> getOtp(@PathVariable String trackingId) {
        System.out.println("[getOtp] called trackingId=" + trackingId);
        Courier courier;
        try {
            courier = courierService.getByTrackingId(trackingId);
        } catch (RuntimeException e) {
            // Don't hard-fail with 403; return a normal 200 with `otp: null`.
            // This prevents the Track page from breaking when the OTP route is hit early.
            HashMap<String, String> resp = new HashMap<>();
            resp.put("otp", null);
            return ResponseEntity.ok(resp);
        }
        
        // Only show OTP if it exists and parcel is out for delivery
        if ("OUT_FOR_DELIVERY".equals(courier.getStatus().name())) {
            // Do not auto-generate OTP here.
            // OTP should only appear after the agent explicitly clicks "Generate OTP".
            String deliveryOtp = courier.getDeliveryOtp();
            boolean otpMissing = (deliveryOtp == null || deliveryOtp.trim().isEmpty());
            if (otpMissing) {
                // Lazy-fill OTP for existing OUT_FOR_DELIVERY parcels where OTP might not have been generated yet.
                courierService.generateOtp(trackingId);
                courier = courierService.getByTrackingId(trackingId);
                deliveryOtp = courier.getDeliveryOtp();
                if (deliveryOtp == null || deliveryOtp.trim().isEmpty()) deliveryOtp = null;
            }
            HashMap<String, String> resp = new HashMap<>();
            resp.put("otp", deliveryOtp);
            return ResponseEntity.ok(resp);
        }
        
        HashMap<String, String> resp = new HashMap<>();
        resp.put("otp", null);
        return ResponseEntity.ok(resp);
    }
}
