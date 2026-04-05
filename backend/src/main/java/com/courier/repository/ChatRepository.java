package com.courier.repository;

import com.courier.model.ChatMessage;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ChatRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByTrackingIdOrderByCreatedAtAsc(String trackingId);
    List<ChatMessage> findBySender(User sender);
}

