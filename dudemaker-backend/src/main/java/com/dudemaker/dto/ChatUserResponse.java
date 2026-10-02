package com.dudemaker.dto;

public class ChatUserResponse {

    private Long userId;
    private String displayName;
    private String profileImageUrl;

    public ChatUserResponse() {
    }

    public ChatUserResponse(
            Long userId,
            String displayName,
            String profileImageUrl) {

        this.userId = userId;
        this.displayName = displayName;
        this.profileImageUrl = profileImageUrl;
    }

    public Long getUserId() {
        return userId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getProfileImageUrl() {
        return profileImageUrl;
    }
}