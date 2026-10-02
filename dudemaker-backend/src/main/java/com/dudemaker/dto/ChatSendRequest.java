package com.dudemaker.dto;

public class ChatSendRequest {

    private Long receiverId;
    private String content;

    public ChatSendRequest() {
    }

    public Long getReceiverId() { return receiverId; }
    public void setReceiverId(Long receiverId) { this.receiverId = receiverId; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}