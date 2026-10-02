package com.dudemaker.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_presence")
public class UserPresence {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "last_seen", nullable = false)
    private Instant lastSeen;

    public UserPresence() {
    }

    public UserPresence(Long userId, Instant lastSeen) {
        this.userId = userId;
        this.lastSeen = lastSeen;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Instant getLastSeen() { return lastSeen; }
    public void setLastSeen(Instant lastSeen) { this.lastSeen = lastSeen; }
}