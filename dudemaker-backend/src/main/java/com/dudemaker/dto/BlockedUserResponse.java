package com.dudemaker.dto;

import java.time.LocalDateTime;

public class BlockedUserResponse {

    private Long id;
    private LocalDateTime createdAt;
    private BlockedUserData blocked;

    public BlockedUserResponse(
            Long id,
            LocalDateTime createdAt,
            BlockedUserData blocked) {
        this.id = id;
        this.createdAt = createdAt;
        this.blocked = blocked;
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public BlockedUserData getBlocked() {
        return blocked;
    }

    public static class BlockedUserData {

        private Long id;
        private String email;
        private ProfileData profile;

        public BlockedUserData(
                Long id,
                String email,
                ProfileData profile) {
            this.id = id;
            this.email = email;
            this.profile = profile;
        }

        public Long getId() {
            return id;
        }

        public String getEmail() {
            return email;
        }

        public ProfileData getProfile() {
            return profile;
        }
    }

    public static class ProfileData {

        private String displayName;
        private Integer age;
        private String locationText;
        private String profileImageUrl;

        public ProfileData(
                String displayName,
                Integer age,
                String locationText,
                String profileImageUrl) {
            this.displayName = displayName;
            this.age = age;
            this.locationText = locationText;
            this.profileImageUrl = profileImageUrl;
        }

        public String getDisplayName() {
            return displayName;
        }

        public Integer getAge() {
            return age;
        }

        public String getLocationText() {
            return locationText;
        }

        public String getProfileImageUrl() {
            return profileImageUrl;
        }
    }
}