package com.dudemaker.controller;

import com.dudemaker.dto.ChatReadRequest;
import com.dudemaker.dto.ChatSendRequest;
import com.dudemaker.dto.MessageResponse;
import com.dudemaker.entity.Message;
import com.dudemaker.service.MessageService;

import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Controller
public class ChatSocketController {

    private final MessageService messageService;
    private final SimpMessagingTemplate template;

    public ChatSocketController(MessageService messageService,
                                SimpMessagingTemplate template) {
        this.messageService = messageService;
        this.template = template;
    }

    @MessageMapping("/chat.send")
    public void send(ChatSendRequest req, Principal principal) {

        Long senderId = Long.valueOf(principal.getName());

        String content = req.getContent() == null ? "" : req.getContent().trim();

        if (content.isEmpty() || content.length() > 2000) {
            throw new IllegalArgumentException("Invalid message");
        }

        // block check + save + notification happen inside sendMessage
        Message saved = messageService.sendMessage(
                senderId, req.getReceiverId(), content);

        MessageResponse dto = MessageResponse.from(saved);

        // to the receiver
        template.convertAndSendToUser(
                String.valueOf(req.getReceiverId()), "/queue/messages", dto);

        // echo back to the sender
        template.convertAndSendToUser(
                String.valueOf(senderId), "/queue/messages", dto);
    }

    @MessageMapping("/chat.read")
    public void read(ChatReadRequest req, Principal principal) {

        Long me = Long.valueOf(principal.getName());

        messageService.markConversationAsRead(me, req.getOtherUserId());

        // tell the other user their messages were read
        template.convertAndSendToUser(
                String.valueOf(req.getOtherUserId()),
                "/queue/read",
                Map.of("readerId", me));
    }

    @MessageExceptionHandler
    @SendToUser("/queue/errors")
    public String handleError(Exception e) {
        return e.getMessage();
    }
}