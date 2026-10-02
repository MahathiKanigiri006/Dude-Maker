package com.dudemaker.service;

import com.dudemaker.entity.User;
import com.dudemaker.entity.UserPresence;
import com.dudemaker.repository.BlockedUserRepository;
import com.dudemaker.repository.MessageRepository;
import com.dudemaker.repository.UserPresenceRepository;
import com.dudemaker.repository.UserRepository;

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

    // userId -> open socket sessions (several tabs are possible)
    private final Map<Long, Set<String>> userSessions = new ConcurrentHashMap<>();
    // sessionId -> userId
    private final Map<String, Long> sessionUser = new ConcurrentHashMap<>();

    private final SimpMessagingTemplate template;
    private final UserPresenceRepository presenceRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final BlockedUserRepository blockedUserRepository;

    public PresenceService(SimpMessagingTemplate template,
                           UserPresenceRepository presenceRepository,
                           MessageRepository messageRepository,
                           UserRepository userRepository,
                           BlockedUserRepository blockedUserRepository) {
        this.template = template;
        this.presenceRepository = presenceRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.blockedUserRepository = blockedUserRepository;
    }

    @EventListener
    public void onConnected(SessionConnectedEvent event) {
        Principal p = event.getUser();
        if (p == null) return;

        Long userId = Long.valueOf(p.getName());
        String sessionId = StompHeaderAccessor.wrap(event.getMessage()).getSessionId();

        sessionUser.put(sessionId, userId);

        Set<String> sessions =
                userSessions.computeIfAbsent(userId, k -> ConcurrentHashMap.newKeySet());
        boolean wasOffline = sessions.isEmpty();
        sessions.add(sessionId);

        if (wasOffline) {
            notifyPartners(userId, true, null);
        }
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        Long userId = sessionUser.remove(event.getSessionId());
        if (userId == null) return;

        Set<String> sessions = userSessions.get(userId);
        if (sessions == null) return;

        sessions.remove(event.getSessionId());

        if (sessions.isEmpty()) {
            userSessions.remove(userId);

            Instant now = Instant.now();
            try {
                presenceRepository.save(new UserPresence(userId, now));
            } catch (Exception e) {
                System.out.println("Could not save last seen: " + e.getMessage());
            }

            notifyPartners(userId, false, now);
        }
    }

    public boolean isOnline(Long userId) {
        Set<String> s = userSessions.get(userId);
        return s != null && !s.isEmpty();
    }

    /** True if either user has blocked the other. */
    public boolean isBlockedEitherWay(Long a, Long b) {
        User ua = userRepository.findById(a).orElse(null);
        User ub = userRepository.findById(b).orElse(null);
        if (ua == null || ub == null) return true;
        return blockedUserRepository.existsByBlockerAndBlocked(ua, ub)
            || blockedUserRepository.existsByBlockerAndBlocked(ub, ua);
    }

    /** What 'viewer' is allowed to see about 'target'. */
    public Map<String, Object> statusFor(Long viewerId, Long targetId) {

        if (isBlockedEitherWay(viewerId, targetId)) {
            return payload(targetId, false, null, false);
        }

        if (isOnline(targetId)) {
            return payload(targetId, true, null, true);
        }

        Instant lastSeen = presenceRepository.findById(targetId)
                .map(UserPresence::getLastSeen)
                .orElse(null);

        return payload(targetId, false, lastSeen, true);
    }

    // Push a status change ONLY to online people I have chatted with (and not blocked)
    private void notifyPartners(Long userId, boolean online, Instant lastSeen) {
        Map<String, Object> data = payload(userId, online, lastSeen, true);

        for (Long partnerId : messageRepository.findChatPartnerIds(userId)) {
            if (partnerId.equals(userId)) continue;
            if (!isOnline(partnerId)) continue;
            if (isBlockedEitherWay(userId, partnerId)) continue;

            template.convertAndSendToUser(
                    String.valueOf(partnerId), "/queue/presence", data);
        }
    }

    private Map<String, Object> payload(Long userId, boolean online,
                                        Instant lastSeen, boolean visible) {
        Map<String, Object> m = new HashMap<>();
        m.put("userId", userId);
        m.put("online", online);
        m.put("visible", visible);
        m.put("lastSeen", lastSeen == null ? null : lastSeen.toEpochMilli());
        return m;
    }
}