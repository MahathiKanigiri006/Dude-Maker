package com.dudemaker.controller;

import com.dudemaker.dto.ChatUserResponse;
import com.dudemaker.dto.ChatUserView;
import com.dudemaker.dto.ConversationResponse;
import com.dudemaker.dto.MessageResponse;
import com.dudemaker.entity.User;
import com.dudemaker.repository.ProfileRepository;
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
    private final ProfileRepository profileRepository;

    public MessageController(
            MessageService messageService,
            UserRepository userRepository,
            ProfileRepository profileRepository) {

        this.messageService = messageService;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    private User currentUser(Authentication authentication) {
        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Get all conversations (includes name + photo)
    @GetMapping("/conversations")
    public ResponseEntity<List<ConversationResponse>> getConversations(
            Authentication authentication) {

        return ResponseEntity.ok(
                messageService.getConversations(currentUser(authentication).getId()));
    }

    // Unread messages (list)
    @GetMapping("/unread/all")
    public ResponseEntity<List<MessageResponse>> getUnreadMessages(
            Authentication authentication) {

        return ResponseEntity.ok(
                messageService.getUnreadMessages(currentUser(authentication).getId())
                        .stream()
                        .map(MessageResponse::from)
                        .toList());
    }

    // Unread messages (count only, one COUNT query)
    @GetMapping("/unread/count")
    public ResponseEntity<Long> getUnreadCount(Authentication authentication) {

        return ResponseEntity.ok(
                messageService.countUnread(currentUser(authentication).getId()));
    }

    // Mark conversation as read
    @PutMapping("/{userId}/read")
    public ResponseEntity<String> markConversationAsRead(
            @PathVariable Long userId,
            Authentication authentication) {

        messageService.markConversationAsRead(
                currentUser(authentication).getId(), userId);

        return ResponseEntity.ok("Conversation marked as read");
    }

    // Get conversation with another user
    @GetMapping("/{userId}")
    public ResponseEntity<List<MessageResponse>> getConversation(
            @PathVariable Long userId,
            Authentication authentication) {

        return ResponseEntity.ok(
                messageService.getConversation(
                        currentUser(authentication).getId(), userId)
                        .stream()
                        .map(MessageResponse::from)
                        .toList());
    }

    // Minimal user info for a chat (1 query)
    @GetMapping("/user/{userId}")
    public ResponseEntity<ChatUserResponse> getChatUser(
            @PathVariable Long userId) {

        ChatUserView v = profileRepository.findChatUser(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        return ResponseEntity.ok(
                new ChatUserResponse(
                        v.getUserId(),
                        v.getDisplayName(),
                        v.getProfileImageUrl()));
    }

    // Send message (REST fallback)
    @PostMapping("/{receiverId}")
    public ResponseEntity<MessageResponse> sendMessage(
            @PathVariable Long receiverId,
            @RequestBody String content,
            Authentication authentication) {

        User sender = currentUser(authentication);

        content = content.trim();

        if (content.startsWith("\"") && content.endsWith("\"") && content.length() >= 2) {
            content = content.substring(1, content.length() - 1);
        }

        if (content.isBlank()) {
            throw new RuntimeException("Message cannot be empty");
        }

        return ResponseEntity.ok(
                MessageResponse.from(
                        messageService.sendMessage(sender.getId(), receiverId, content)));
    }
 // Delete conversation for the logged-in user only
    @DeleteMapping("/conversations/{userId}")
    public ResponseEntity<String> deleteConversation(
            @PathVariable Long userId,
            Authentication authentication) {

        Long currentUserId = currentUser(authentication).getId();

        messageService.deleteConversation(currentUserId, userId);

        return ResponseEntity.ok("Conversation deleted successfully");
    }
}