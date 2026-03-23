package com.courier.repository;

import com.courier.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByTrackingIdOrderByCreatedAtAsc(String trackingId);
}

