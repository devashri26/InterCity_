package com.courier.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.courier.model.Courier;
import com.courier.service.CourierService;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryController {

    @Autowired private CourierService courierService;

    // All BOOKED parcels — agents can see and accept
    @GetMapping("/available")
    public ResponseEntity<List<Courier>> getAvailable() {
        return ResponseEntity.ok(courierService.getAvailableCouriers());
    }

    // Agent accepts a parcel
    @PostMapping("/accept/{trackingId}")
    public ResponseEntity<Courier> accept(@PathVariable String trackingId, Authentication auth) {
        return ResponseEntity.ok(courierService.acceptCourier(trackingId, auth.getName()));
    }

    // Agent's assigned couriers
    @GetMapping("/my")
    public ResponseEntity<List<Courier>> myDeliveries(Authentication auth) {
        return ResponseEntity.ok(courierService.getAgentCouriers(auth.getName()));
    }

    // Update status (IN_TRANSIT, OUT_FOR_DELIVERY)
    @PutMapping("/status")
    public ResponseEntity<Courier> updateStatus(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(courierService.updateStatus(
                body.get("trackingId"), body.get("status"), body.get("location")));
    }

    // Generate OTP for delivery
    @PostMapping("/otp/{trackingId}")
    public ResponseEntity<String> generateOtp(@PathVariable String trackingId) {
        System.out.println("[DeliveryController.generateOtp] trackingId=" + trackingId);
        courierService.generateOtp(trackingId);
        return ResponseEntity.ok("OTP generated for customer");
    }

    // Confirm delivery with OTP
    @PostMapping("/confirm/{trackingId}")
    public ResponseEntity<Courier> confirmDelivery(
            @PathVariable String trackingId,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(courierService.confirmDelivery(trackingId, body.get("otp")));
    }

    // Mark delivery attempt as failed
    @PostMapping("/fail-attempt")
    public ResponseEntity<Courier> failAttempt(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(courierService.markDeliveryFailed(
                body.get("trackingId"), body.get("reason"), body.get("location")));
    }
}
