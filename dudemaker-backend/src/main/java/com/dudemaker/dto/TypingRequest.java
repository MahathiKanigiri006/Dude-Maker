package com.dudemaker.dto;

public class TypingRequest {

    private Long otherUserId;
    private boolean typing;

    public TypingRequest() {
    }

    public Long getOtherUserId() { return otherUserId; }
    public void setOtherUserId(Long otherUserId) { this.otherUserId = otherUserId; }

    public boolean isTyping() { return typing; }
    public void setTyping(boolean typing) { this.typing = typing; }
}