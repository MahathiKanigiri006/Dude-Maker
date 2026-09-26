package com.dudemaker.dto;

public class NearbyUserResponse {

    private Long userId;
    private String displayName;
    private Integer age;
    private String gender;
    private String college;
    private String locationText;
    private String interests;
    private String profileImageUrl;
    private Double distanceKm;

    public NearbyUserResponse() {
    }

    public NearbyUserResponse(
            Long userId,
            String displayName,
            Integer age,
            String gender,
            String college,
            String locationText,
            String interests,
            String profileImageUrl,
            Double distanceKm) {

        this.userId = userId;
        this.displayName = displayName;
        this.age = age;
        this.gender = gender;
        this.college = college;
        this.locationText = locationText;
        this.interests = interests;
        this.profileImageUrl = profileImageUrl;
        this.distanceKm = distanceKm;
    }

    public Long getUserId() {
        return userId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public Integer getAge() {
        return age;
    }

    public String getGender() {
        return gender;
    }

    public String getCollege() {
        return college;
    }

    public String getLocationText() {
        return locationText;
    }

    public String getInterests() {
        return interests;
    }

    public String getProfileImageUrl() {
        return profileImageUrl;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }
}