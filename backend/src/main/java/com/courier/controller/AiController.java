package com.courier.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.courier.dto.EtaPredictionResponse;
import com.courier.service.GeminiAiService;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiController {

    @Autowired private GeminiAiService geminiAiService;

    @GetMapping("/predict-eta/{trackingId}")
    public ResponseEntity<?> predictEta(@PathVariable String trackingId) {
        try {
            EtaPredictionResponse resp = geminiAiService.predictEta(trackingId);
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody Map<String, String> body) {
        try {
            String trackingId = body.get("trackingId");
            String message = body.get("message");
            if (trackingId == null || message == null || message.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "trackingId and message are required."));
            }
            return ResponseEntity.ok(geminiAiService.chatWithAssistant(trackingId, message));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
