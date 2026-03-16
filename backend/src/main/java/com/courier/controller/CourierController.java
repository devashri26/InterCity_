package com.courier.controller;

import com.courier.dto.CourierRequest;
import com.courier.model.Courier;
import com.courier.service.CourierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courier")
public class CourierController {

    @Autowired private CourierService courierService;

    @PostMapping
    public ResponseEntity<Courier> create(@RequestBody CourierRequest req, Authentication auth) {
        return ResponseEntity.ok(courierService.createCourier(req, auth.getName()));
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
    public ResponseEntity<List<Courier>> getMyCouriers(Authentication auth) {
        return ResponseEntity.ok(courierService.getMyCouriers(auth.getName()));
    }

    @PutMapping("/status/{trackingId}")
    public ResponseEntity<Courier> updateStatus(@PathVariable String trackingId,
                                                 @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(courierService.updateStatus(
                trackingId, body.get("status"), body.get("location")));
    }
}
