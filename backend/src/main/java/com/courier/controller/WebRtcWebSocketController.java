package com.courier.controller;

import com.courier.dto.WebRtcSignalMessage;
import com.courier.dto.WebRtcSignalRequest;
import com.courier.config.JwtUtil;
import com.courier.service.ChatService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.Message;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Controller;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.Principal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Controller
public class WebRtcWebSocketController {

    private static final Logger log = LoggerFactory.getLogger(WebRtcWebSocketController.class);

    @Autowired private ChatService chatService;
    @Autowired private SimpMessagingTemplate messagingTemplate;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private ObjectMapper objectMapper;

    /**
     * Read body from {@link Message#getPayload()} — STOMP may deliver String, byte[], or ByteBuffer;
     * {@code @Payload byte[]} is often null when the broker uses String, so relay never ran.
     */
    @MessageMapping("/webrtc.signal")
    public void signal(Message<?> message, Principal principal) {
        String jsonBody = extractTextPayload(message);
        Object raw = message != null ? message.getPayload() : null;
        log.info("WebRTC STOMP payload type={}, len={}: {}",
                raw != null ? raw.getClass().getSimpleName() : "null",
                jsonBody.length(),
                truncate(jsonBody, 400));

        WebRtcSignalRequest req;
        try {
            if (jsonBody.isBlank()) {
                throw new IllegalArgumentException("empty body");
            }
            req = objectMapper.readValue(jsonBody, WebRtcSignalRequest.class);
        } catch (Exception e) {
            log.error("WebRTC JSON parse failed: {}", e.getMessage());
            throw new RuntimeException("Invalid WebRTC payload: " + e.getMessage());
        }

        String email = principal != null ? principal.getName() : null;
        if (email == null) {
            email = extractEmailFromStompAuthorization(message);
        }
        if (email == null || email.isBlank()) {
            log.warn("WebRTC signal denied: missing sender for trackingId={}", req.getTrackingId());
            throw new RuntimeException("Unauthenticated websocket request");
        }
        if (req.getTrackingId() == null || req.getTrackingId().isBlank()) {
            throw new RuntimeException("Invalid WebRTC signal");
        }
        if (req.getType() == null || req.getType().isBlank()) {
            throw new RuntimeException("Invalid WebRTC signal type");
        }

        chatService.validateParticipant(req.getTrackingId(), email);

        WebRtcSignalMessage out = new WebRtcSignalMessage(email, req.getType().toUpperCase(), req.getPayload());
        messagingTemplate.convertAndSend("/topic/webrtc/" + req.getTrackingId(), out);
        log.info("WebRTC signal relayed: trackingId={}, type={}, from={}", req.getTrackingId(), out.getType(), email);
    }

    private static String extractTextPayload(Message<?> message) {
        if (message == null || message.getPayload() == null) {
            return "";
        }
        Object p = message.getPayload();
        if (p instanceof String) {
            return (String) p;
        }
        if (p instanceof byte[]) {
            return new String((byte[]) p, StandardCharsets.UTF_8);
        }
        if (p instanceof ByteBuffer) {
            ByteBuffer bb = ((ByteBuffer) p).duplicate();
            byte[] arr = new byte[bb.remaining()];
            bb.get(arr);
            return new String(arr, StandardCharsets.UTF_8);
        }
        return p.toString();
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "…";
    }

    private String extractEmailFromStompAuthorization(Message<?> message) {
        try {
            StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);
            String[] variants = new String[] { "Authorization", "authorization", "AUTHORIZATION" };
            String authHeader = null;
            for (String v : variants) {
                String value = accessor.getFirstNativeHeader(v);
                if (value != null) {
                    authHeader = value;
                    break;
                }
            }
            if (authHeader == null || authHeader.isBlank()) return null;
            String token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
            if (!jwtUtil.validateToken(token)) return null;
            return jwtUtil.extractEmail(token);
        } catch (Exception e) {
            log.warn("Failed to extract STOMP auth email for WebRTC", e);
            return null;
        }
    }
}
