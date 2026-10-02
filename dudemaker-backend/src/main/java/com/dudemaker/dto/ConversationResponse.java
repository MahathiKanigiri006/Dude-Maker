package com.dudemaker.dto;

import java.time.LocalDateTime;

public class ConversationResponse {

    private Long userId;
    private String displayName;
    private String profileImageUrl;
    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private Long unreadCount;

    public ConversationResponse() {
    }

    public ConversationResponse(
            Long userId,
            String displayName,
            String profileImageUrl,
            String lastMessage,
            LocalDateTime lastMessageTime,
            Long unreadCount) {

        this.userId = userId;
        this.displayName = displayName;
        this.profileImageUrl = profileImageUrl;
        this.lastMessage = lastMessage;
        this.lastMessageTime = lastMessageTime;
        this.unreadCount = unreadCount;
    }

    public Long getUserId() { return userId; }
    public String getDisplayName() { return displayName; }
    public String getProfileImageUrl() { return profileImageUrl; }
    public String getLastMessage() { return lastMessage; }
    public LocalDateTime getLastMessageTime() { return lastMessageTime; }
    public Long getUnreadCount() { return unreadCount; }
}