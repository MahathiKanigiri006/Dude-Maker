package com.dudemaker.controller;

import com.dudemaker.entity.Notification;
import com.dudemaker.entity.User;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.service.NotificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository) {

        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    // Get all notifications
    @GetMapping
    public ResponseEntity<List<Notification>> getNotifications(
            Authentication authentication) {

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return ResponseEntity.ok(
                notificationService.getUserNotifications(user)
        );
    }

    // Get unread notifications
    @GetMapping("/unread")
    public ResponseEntity<List<Notification>> getUnreadNotifications(
            Authentication authentication) {

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return ResponseEntity.ok(
                notificationService.getUnreadNotifications(user)
        );
    }

    // Get pending notifications
    @GetMapping("/pending")
    public ResponseEntity<List<Notification>> getPendingNotifications(
            Authentication authentication) {

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return ResponseEntity.ok(
                notificationService.getPendingNotifications(user)
        );
    }

    // Mark one notification as read
    @PutMapping("/{id}/read")
    public ResponseEntity<String> markAsRead(
            @PathVariable Long id,
            Authentication authentication) {

        Notification notification =
                notificationService.getNotificationById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Notification not found"
                                ));

        // Security check:
        // Only the owner can mark their notification as read
        User currentUser = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (!notification.getUser().getId()
                .equals(currentUser.getId())) {

            return ResponseEntity.status(403)
                    .body("You cannot modify this notification");
        }

        notification.setRead(true);

        notificationService.saveNotification(notification);

        return ResponseEntity.ok(
                "Notification marked as read"
        );
    }

    // Mark all notifications as read
    @PutMapping("/read-all")
    public ResponseEntity<String> markAllAsRead(
            Authentication authentication) {

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        List<Notification> notifications =
                notificationService.getUserNotifications(user);

        for (Notification notification : notifications) {

            if (!notification.getRead()) {
                notification.setRead(true);
                notificationService.saveNotification(notification);
            }
        }

        return ResponseEntity.ok(
                "All notifications marked as read"
        );
    }

    // Delete notification
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteNotification(
            @PathVariable Long id) {

        notificationService.deleteNotification(id);

        return ResponseEntity.ok(
                "Notification deleted successfully"
        );
    }
}