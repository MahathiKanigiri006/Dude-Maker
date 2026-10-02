package com.dudemaker.controller;

import com.dudemaker.dto.ChatReadRequest;
import com.dudemaker.dto.TypingRequest;
import com.dudemaker.service.PresenceService;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

@Controller
public class PresenceController {

    private final PresenceService presenceService;
    private final SimpMessagingTemplate template;

    public PresenceController(PresenceService presenceService,
                              SimpMessagingTemplate template) {
        this.presenceService = presenceService;
        this.template = template;
    }

    // "Is this person online / when were they last seen?"
    @MessageMapping("/presence.check")
    public void check(ChatReadRequest req, Principal principal) {

        Long me = Long.valueOf(principal.getName());

        template.convertAndSendToUser(
                principal.getName(),
                "/queue/presence",
                presenceService.statusFor(me, req.getOtherUserId()));
    }

    // "I'm typing..." -> forward to the other person
    @MessageMapping("/typing")
    public void typing(TypingRequest req, Principal principal) {

        Long me = Long.valueOf(principal.getName());
        Long other = req.getOtherUserId();

        if (other == null || other.equals(me)) return;
        if (presenceService.isBlockedEitherWay(me, other)) return;

        Map<String, Object> payload = new HashMap<>();
        payload.put("userId", me);
        payload.put("typing", req.isTyping());

        template.convertAndSendToUser(
                String.valueOf(other), "/queue/typing", payload);
    }
}