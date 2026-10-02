package com.dudemaker.dto;

import com.dudemaker.entity.Message;
import java.time.LocalDateTime;

public class MessageResponse {

    public static class UserRef {
        private final Long id;

        public UserRef(Long id) {
            this.id = id;
        }

        public Long getId() {
            return id;
        }
    }

    private Long id;
    private UserRef sender;
    private UserRef receiver;
    private String content;
    private LocalDateTime createdAt;
    private Boolean read;

    public static MessageResponse from(Message m) {
        MessageResponse r = new MessageResponse();
        r.id = m.getId();
        r.sender = new UserRef(m.getSender().getId());
        r.receiver = new UserRef(m.getReceiver().getId());
        r.content = m.getContent();
        r.createdAt = m.getCreatedAt();
        r.read = m.getRead();
        return r;
    }

    public Long getId() { return id; }
    public UserRef getSender() { return sender; }
    public UserRef getReceiver() { return receiver; }
    public String getContent() { return content; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public Boolean getRead() { return read; }
}