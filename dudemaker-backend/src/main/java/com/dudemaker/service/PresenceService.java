
package com.dudemaker.service;

import com.dudemaker.entity.User;
import com.dudemaker.entity.UserPresence;
import com.dudemaker.entity.UserSettings;
import com.dudemaker.repository.BlockedUserRepository;
import com.dudemaker.repository.MessageRepository;
import com.dudemaker.repository.UserPresenceRepository;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.repository.UserSettingsRepository;

import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class PresenceService {

    // User ID -> active WebSocket session IDs
    private final Map<Long, Set<String>> userSessions =
            new ConcurrentHashMap<>();

    // Session ID -> user ID
    private final Map<String, Long> sessionUser =
            new ConcurrentHashMap<>();

    private final SimpMessagingTemplate template;
    private final UserPresenceRepository presenceRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final BlockedUserRepository blockedUserRepository;
    private final UserSettingsRepository userSettingsRepository;

    public PresenceService(
            SimpMessagingTemplate template,
            UserPresenceRepository presenceRepository,
            MessageRepository messageRepository,
            UserRepository userRepository,
            BlockedUserRepository blockedUserRepository,
            UserSettingsRepository userSettingsRepository) {

        this.template = template;
        this.presenceRepository = presenceRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.blockedUserRepository = blockedUserRepository;
        this.userSettingsRepository = userSettingsRepository;
    }

    @EventListener
    public void onConnected(SessionConnectedEvent event) {
        Principal principal = event.getUser();

        if (principal == null) {
            System.out.println(
                    "PRESENCE: Connected session has no principal");
            return;
        }

        Long userId;

        try {
            userId = Long.valueOf(principal.getName());
        } catch (NumberFormatException ex) {
            System.out.println(
                    "PRESENCE: Invalid principal " + principal.getName());
            return;
        }

        String sessionId =
                StompHeaderAccessor.wrap(event.getMessage()).getSessionId();

        if (sessionId == null) {
            return;
        }

        sessionUser.put(sessionId, userId);

        Set<String> sessions = userSessions.computeIfAbsent(
                userId,
                key -> ConcurrentHashMap.newKeySet()
        );

        boolean wasOffline = sessions.isEmpty();
        sessions.add(sessionId);

        System.out.println(
                "PRESENCE CONNECTED -> userId=" + userId
                        + ", sessionId=" + sessionId
                        + ", activeSessions=" + sessions.size()
        );

        if (wasOffline) {
            notifyPartners(userId, true, null);
        }
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        String sessionId = event.getSessionId();
        Long userId = sessionUser.remove(sessionId);

        if (userId == null) {
            System.out.println(
                    "PRESENCE DISCONNECT: Unknown session " + sessionId);
            return;
        }

        Set<String> sessions = userSessions.get(userId);

        if (sessions == null) {
            return;
        }

        sessions.remove(sessionId);

        System.out.println(
                "PRESENCE DISCONNECTED -> userId=" + userId
                        + ", activeSessions=" + sessions.size()
        );

        // Keep the user online if another session is connected.
        if (!sessions.isEmpty()) {
            return;
        }

        userSessions.remove(userId, sessions);

        Instant now = Instant.now();

        try {
            presenceRepository.save(new UserPresence(userId, now));
        } catch (Exception ex) {
            System.out.println(
                    "Could not save last seen: " + ex.getMessage());
        }

        notifyPartners(userId, false, now);
    }

    // Actual WebSocket connection status.
    public boolean isOnline(Long userId) {
        if (userId == null) {
            return false;
        }

        Set<String> sessions = userSessions.get(userId);
        return sessions != null && !sessions.isEmpty();
    }

    // Read the user's Online Status privacy preference.
    public boolean isOnlineStatusVisible(Long userId) {
        if (userId == null) {
            return false;
        }

        User user = userRepository.findById(userId).orElse(null);

        if (user == null || user.getEmail() == null) {
            return false;
        }

        return userSettingsRepository
                .findByUserEmail(user.getEmail())
                .map(UserSettings::isOnline)
                .orElse(true);
    }

    public boolean isBlockedEitherWay(Long a, Long b) {
        if (a == null || b == null || a.equals(b)) {
            return true;
        }

        User userA = userRepository.findById(a).orElse(null);
        User userB = userRepository.findById(b).orElse(null);

        if (userA == null || userB == null) {
            return true;
        }

        return blockedUserRepository.existsByBlockerAndBlocked(userA, userB)
                || blockedUserRepository.existsByBlockerAndBlocked(userB, userA);
    }


    // Return the target's status without exposing hidden last-seen data.
    public Map<String, Object> statusFor(Long viewerId, Long targetId) {
        if (targetId == null || viewerId == null) {
         return payload(targetId, false, null, false);
     }

     // Allow users to see their own actual connection status.
     if (viewerId.equals(targetId)) {
         boolean online = isOnline(targetId);

         Instant lastSeen = null;

         if (!online) {
             lastSeen = presenceRepository.findById(targetId)
                     .map(UserPresence::getLastSeen)
                     .orElse(null);
         }

         return payload(targetId, online, lastSeen, true);
     }

     // Preserve existing blocking restrictions for other users.
     if (isBlockedEitherWay(viewerId, targetId)) {
         return payload(targetId, false, null, false);
     }

     if (!isOnlineStatusVisible(targetId)) {
         return payload(targetId, false, null, true);
     }

     if (isOnline(targetId)) {
         return payload(targetId, true, null, true);
     }

     Instant lastSeen = presenceRepository.findById(targetId)
             .map(UserPresence::getLastSeen)
             .orElse(null);

     return payload(targetId, false, lastSeen, true);
 }


    // Send an updated status when the user changes their privacy setting.
    public void broadcastCurrentStatus(Long userId) {
        if (userId == null) {
            return;
        }

        boolean visible = isOnlineStatusVisible(userId);
        boolean online = visible && isOnline(userId);

        Instant lastSeen = null;

        if (visible && !online) {
            lastSeen = presenceRepository.findById(userId)
                    .map(UserPresence::getLastSeen)
                    .orElse(null);
        }

        Map<String, Object> data =
                payload(userId, online, lastSeen, true);

        for (Long partnerId : messageRepository.findChatPartnerIds(userId)) {
            if (partnerId == null || partnerId.equals(userId)) {
                continue;
            }

            if (!isOnline(partnerId)) {
                continue;
            }

            if (isBlockedEitherWay(userId, partnerId)) {
                continue;
            }

            template.convertAndSendToUser(
                    String.valueOf(partnerId),
                    "/queue/presence",
                    data
            );
        }
    }

    // Notify connected chat partners when connection status changes.
    private void notifyPartners(
            Long userId,
            boolean online,
            Instant lastSeen) {

        boolean visible = isOnlineStatusVisible(userId);

        Map<String, Object> data = visible
                ? payload(userId, online, lastSeen, true)
                : payload(userId, false, null, true);

        for (Long partnerId : messageRepository.findChatPartnerIds(userId)) {
            if (partnerId == null || partnerId.equals(userId)) {
                continue;
            }

            if (!isOnline(partnerId)) {
                continue;
            }

            if (isBlockedEitherWay(userId, partnerId)) {
                continue;
            }

            template.convertAndSendToUser(
                    String.valueOf(partnerId),
                    "/queue/presence",
                    data
            );
        }
    }

    private Map<String, Object> payload(
            Long userId,
            boolean online,
            Instant lastSeen,
            boolean visible) {

        Map<String, Object> data = new HashMap<>();

        data.put("userId", userId);
        data.put("online", online);
        data.put("visible", visible);
        data.put(
                "lastSeen",
                lastSeen == null ? null : lastSeen.toEpochMilli()
        );

        return data;
    }
}
