package com.courier.controller;

import com.courier.dto.ChatMessageResponse;
import com.courier.dto.ChatSendRequest;
import com.courier.config.JwtUtil;
import com.courier.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.Message;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Controller
public class ChatWebSocketController {

    private static final Logger log = LoggerFactory.getLogger(ChatWebSocketController.class);

    @Autowired private ChatService chatService;
    @Autowired private SimpMessagingTemplate messagingTemplate;
    @Autowired private JwtUtil jwtUtil;

    @MessageMapping("/chat.send")
    public void send(ChatSendRequest req, Principal principal, Message<?> message) {
        String email = principal != null ? principal.getName() : null;

        if (email == null && message != null) {
            email = extractEmailFromStompAuthorization(message);
        }

        if (email == null || email.isBlank()) {
            log.warn("Chat send denied: missing sender email for trackingId={}", req != null ? req.getTrackingId() : null);
            throw new RuntimeException("Unauthenticated websocket request");
        }

        log.info("Chat send: trackingId={}, from={}", req.getTrackingId(), email);
        ChatMessageResponse response = chatService.sendMessage(
                req.getTrackingId(),
                req.getMessage(),
                email
        );
        messagingTemplate.convertAndSend("/topic/chat/" + req.getTrackingId(), response);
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
            log.warn("Failed to extract STOMP auth email", e);
            return null;
        }
    }
}

