package com.courier.controller;

import com.courier.dto.LocationUpdate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Controller
public class LocationController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // In-memory store of last known location per trackingId
    private final Map<String, LocationUpdate> lastLocations = new ConcurrentHashMap<>();

    // Agent pushes location via WebSocket: /app/location
    @MessageMapping("/location")
    public void updateLocation(@Payload LocationUpdate update) {
        lastLocations.put(update.getTrackingId(), update);
        // Broadcast to all subscribers of /topic/location/{trackingId}
        messagingTemplate.convertAndSend(
            "/topic/location/" + update.getTrackingId(), update
        );
    }

    // REST fallback: get last known location
    @GetMapping("/api/location/{trackingId}")
    @ResponseBody
    public LocationUpdate getLastLocation(@PathVariable String trackingId) {
        return lastLocations.getOrDefault(trackingId,
            new LocationUpdate(trackingId, 18.5204, 73.8567, "Agent", "IN_TRANSIT"));
    }
}
