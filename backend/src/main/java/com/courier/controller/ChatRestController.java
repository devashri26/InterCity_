package com.courier.controller;

import com.courier.dto.ChatMessageResponse;
import com.courier.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatRestController {

    @Autowired private ChatService chatService;

    @GetMapping("/{trackingId}")
    public ResponseEntity<List<ChatMessageResponse>> getChat(
            @PathVariable String trackingId,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(chatService.getMessages(trackingId, email));
    }
}

