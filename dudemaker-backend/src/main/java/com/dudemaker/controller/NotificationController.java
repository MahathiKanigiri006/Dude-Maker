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

    private User currentUser(Authentication authentication) {
        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Get all notifications
    @GetMapping
    public ResponseEntity<List<Notification>> getNotifications(
            Authentication authentication) {

        return ResponseEntity.ok(
                notificationService.getUserNotifications(currentUser(authentication)));
    }

    // Get unread notifications
    @GetMapping("/unread")
    public ResponseEntity<List<Notification>> getUnreadNotifications(
            Authentication authentication) {

        return ResponseEntity.ok(
                notificationService.getUnreadNotifications(currentUser(authentication)));
    }

    // Unread count only (one COUNT query) - used by the bell badge
    @GetMapping("/unread/count")
    public ResponseEntity<Long> getUnreadCount(Authentication authentication) {

        return ResponseEntity.ok(
                notificationService.countUnread(currentUser(authentication).getId()));
    }

    // Get pending notifications
    @GetMapping("/pending")
    public ResponseEntity<List<Notification>> getPendingNotifications(
            Authentication authentication) {

        return ResponseEntity.ok(
                notificationService.getPendingNotifications(currentUser(authentication)));
    }

    // Mark one notification as read (owner only)
    @PutMapping("/{id}/read")
    public ResponseEntity<String> markAsRead(
            @PathVariable Long id,
            Authentication authentication) {

        Notification notification =
                notificationService.getNotificationById(id)
                        .orElseThrow(() -> new RuntimeException("Notification not found"));

        User me = currentUser(authentication);

        if (!notification.getUser().getId().equals(me.getId())) {
            return ResponseEntity.status(403)
                    .body("You cannot modify this notification");
        }

        notification.setRead(true);
        notificationService.saveNotification(notification);

        return ResponseEntity.ok("Notification marked as read");
    }

    // Mark all as read (one UPDATE query)
    @PutMapping("/read-all")
    public ResponseEntity<String> markAllAsRead(Authentication authentication) {

        notificationService.markAllAsRead(currentUser(authentication).getId());

        return ResponseEntity.ok("All notifications marked as read");
    }

    // Delete notification (owner only)
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteNotification(
            @PathVariable Long id,
            Authentication authentication) {

        Notification notification =
                notificationService.getNotificationById(id)
                        .orElseThrow(() -> new RuntimeException("Notification not found"));

        User me = currentUser(authentication);

        if (!notification.getUser().getId().equals(me.getId())) {
            return ResponseEntity.status(403)
                    .body("You cannot delete this notification");
        }

        notificationService.deleteNotification(id);

        return ResponseEntity.ok("Notification deleted successfully");
    }
}