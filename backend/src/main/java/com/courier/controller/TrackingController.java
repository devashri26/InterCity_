package com.courier.controller;

import com.courier.model.TrackingHistory;
import com.courier.service.TrackingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tracking")
public class TrackingController {

    @Autowired private TrackingService trackingService;

    @GetMapping("/{trackingId}")
    public ResponseEntity<List<TrackingHistory>> track(@PathVariable String trackingId) {
        return ResponseEntity.ok(trackingService.getTrackingHistory(trackingId));
    }
}
