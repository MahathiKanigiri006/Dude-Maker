package com.dudemaker.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_preferences")
public class UserPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "search_radius_km", nullable = false)
    private Integer searchRadiusKm = 5;

    @Column(name = "profile_visibility", nullable = false)
    private Boolean profileVisibility = true;

    @Column(name = "location_privacy", nullable = false)
    private Boolean locationPrivacy = true;

    @Column(name = "nearby_discovery", nullable = false)
    private Boolean nearbyDiscovery = true;

    @Column(name = "online_status", nullable = false)
    private Boolean onlineStatus = true;

    @Column(name = "notify_messages", nullable = false)
    private Boolean notifyMessages = true;

    @Column(name = "notify_connections", nullable = false)
    private Boolean notifyConnections = true;

    @Column(name = "notify_nearby", nullable = false)
    private Boolean notifyNearby = true;

    @Column(name = "sound_notifications", nullable = false)
    private Boolean soundNotifications = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Generate getters and setters in Eclipse
}