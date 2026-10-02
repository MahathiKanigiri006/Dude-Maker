package com.dudemaker.dto;

public class ChatReadRequest {

    private Long otherUserId;

    public ChatReadRequest() {
    }

    public Long getOtherUserId() { return otherUserId; }
    public void setOtherUserId(Long otherUserId) { this.otherUserId = otherUserId; }
}