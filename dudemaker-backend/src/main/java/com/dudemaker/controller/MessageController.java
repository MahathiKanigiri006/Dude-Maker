package com.dudemaker.controller;

import com.dudemaker.dto.ConversationResponse;
import com.dudemaker.entity.Message;
import com.dudemaker.entity.User;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.service.MessageService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;
    private final UserRepository userRepository;

    public MessageController(
            MessageService messageService,
            UserRepository userRepository) {

        this.messageService = messageService;
        this.userRepository = userRepository;
    }

    // Get all conversations
    @GetMapping("/conversations")
    public ResponseEntity<List<ConversationResponse>> getConversations(
            Authentication authentication) {

        User currentUser = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return ResponseEntity.ok(
                messageService.getConversations(
                        currentUser.getId()
                )
        );
    }

    // Get unread messages
    @GetMapping("/unread/all")
    public ResponseEntity<List<Message>> getUnreadMessages(
            Authentication authentication) {

        User currentUser = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return ResponseEntity.ok(
                messageService.getUnreadMessages(
                        currentUser.getId()
                )
        );
    }

    // Mark conversation as read
    @PutMapping("/{userId}/read")
    public ResponseEntity<String> markConversationAsRead(
            @PathVariable Long userId,
            Authentication authentication) {

        User currentUser = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        messageService.markConversationAsRead(
                currentUser.getId(),
                userId
        );

        return ResponseEntity.ok(
                "Conversation marked as read"
        );
    }

    // Get conversation with another user
    @GetMapping("/{userId}")
    public ResponseEntity<List<Message>> getConversation(
            @PathVariable Long userId,
            Authentication authentication) {

        User currentUser = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return ResponseEntity.ok(
                messageService.getConversation(
                        currentUser.getId(),
                        userId
                )
        );
    }

    // Send message
    @PostMapping("/{receiverId}")
    public ResponseEntity<Message> sendMessage(
            @PathVariable Long receiverId,
            @RequestBody String content,
            Authentication authentication) {

        User sender = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        content = content.trim();

        if (content.startsWith("\"")
                && content.endsWith("\"")) {

            content = content.substring(
                    1,
                    content.length() - 1
            );
        }

        if (content.isBlank()) {
            throw new RuntimeException(
                    "Message cannot be empty"
            );
        }

        return ResponseEntity.ok(
                messageService.sendMessage(
                        sender.getId(),
                        receiverId,
                        content
                )
        );
    }
}