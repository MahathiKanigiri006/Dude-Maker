package com.dudemaker.dto;

import java.time.LocalDateTime;

public interface ConversationSummaryView {

    Long getUserId();

    String getDisplayName();

    String getProfileImageUrl();

    String getLastMessage();

    LocalDateTime getLastMessageTime();

    Long getUnreadCount();
}