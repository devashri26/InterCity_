package com.courier.service;

import com.courier.dto.ChatMessageResponse;
import com.courier.model.ChatMessage;
import com.courier.model.Courier;
import com.courier.model.User;
import com.courier.repository.ChatRepository;
import com.courier.repository.CourierRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ChatService {

    @Autowired private ChatRepository chatRepository;
    @Autowired private CourierRepository courierRepository;
    @Autowired private UserRepository userRepository;

    /** Validates sender/agent/admin access for this courier (chat or WebRTC signaling). */
    public void validateParticipant(String trackingId, String email) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found"));
        assertParticipant(courier, email);
    }

    public List<ChatMessageResponse> getMessages(String trackingId, String requesterEmail) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found"));

        assertParticipant(courier, requesterEmail);

        return chatRepository.findByTrackingIdOrderByCreatedAtAsc(trackingId)
                .stream()
                .map(m -> toResponse(m))
                .toList();
    }

    public ChatMessageResponse sendMessage(String trackingId, String message, String senderEmail) {
        if (message == null || message.isBlank()) {
            throw new RuntimeException("Message cannot be empty");
        }
        if (message.length() > 1000) {
            throw new RuntimeException("Message is too long");
        }

        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found"));
        assertParticipant(courier, senderEmail);

        User senderUser = resolveSenderUser(courier, senderEmail);
        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setTrackingId(trackingId);
        chatMessage.setSender(senderUser);
        chatMessage.setMessage(message.trim());
        chatMessage.setCreatedAt(LocalDateTime.now());
        chatRepository.save(chatMessage);

        return toResponse(chatMessage);
    }

    private void assertParticipant(Courier courier, String email) {
        if (email == null || email.isBlank()) {
            throw new AccessDeniedException("Unauthenticated");
        }
        User requester = userRepository.findByEmail(email)
                .orElseThrow(() -> new AccessDeniedException("User not found"));

        boolean isSender = courier.getSender() != null && email.equals(courier.getSender().getEmail());
        boolean isAgent = courier.getAssignedAgent() != null && email.equals(courier.getAssignedAgent().getEmail());
        boolean isAdmin = requester.getRole() == User.Role.ADMIN;

        if (!isAdmin && !isSender && !isAgent) {
            throw new AccessDeniedException("Not allowed to access chat for this courier");
        }
    }

    private User resolveSenderUser(Courier courier, String email) {
        if (courier.getSender() != null && email.equals(courier.getSender().getEmail())) {
            return courier.getSender();
        }
        if (courier.getAssignedAgent() != null && email.equals(courier.getAssignedAgent().getEmail())) {
            return courier.getAssignedAgent();
        }

        // Should be unreachable because assertParticipant was run.
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private ChatMessageResponse toResponse(ChatMessage m) {
        String senderName = m.getSender() != null ? m.getSender().getName() : "Unknown";
        return new ChatMessageResponse(
                m.getId(),
                m.getTrackingId(),
                senderName,
                m.getMessage(),
                m.getCreatedAt()
        );
    }
}

