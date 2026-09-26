package com.dudemaker.dto;

import java.time.LocalDateTime;

public class ConversationResponse {

    private Long userId;
    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private Long unreadCount;

    public ConversationResponse() {
    }

    public ConversationResponse(
            Long userId,
            String lastMessage,
            LocalDateTime lastMessageTime,
            Long unreadCount) {

        this.userId = userId;
        this.lastMessage = lastMessage;
        this.lastMessageTime = lastMessageTime;
        this.unreadCount = unreadCount;
    }

    public Long getUserId() {
        return userId;
    }

    public String getLastMessage() {
        return lastMessage;
    }

    public LocalDateTime getLastMessageTime() {
        return lastMessageTime;
    }

    public Long getUnreadCount() {
        return unreadCount;
    }
}