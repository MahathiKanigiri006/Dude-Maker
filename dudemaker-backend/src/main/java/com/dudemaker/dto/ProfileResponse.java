package com.dudemaker.dto;

import java.math.BigDecimal;

public class ProfileResponse {

    private Long id;
    private Long userId;
    private String displayName;
    private Integer age;
    private String gender;
    private String college;
    private String locationText;
    private String aboutMe;
    private String interests;
    private String profileImageUrl;
    private String coverImageUrl;

    public ProfileResponse() {
    }

    public ProfileResponse(
            Long id,
            Long userId,
            String displayName,
            Integer age,
            String gender,
            String college,
            String locationText,
            String aboutMe,
            String interests,
            String profileImageUrl,
            String coverImageUrl) {

        this.id = id;
        this.userId = userId;
        this.displayName = displayName;
        this.age = age;
        this.gender = gender;
        this.college = college;
        this.locationText = locationText;
        this.aboutMe = aboutMe;
        this.interests = interests;
        this.profileImageUrl = profileImageUrl;
        this.coverImageUrl = coverImageUrl;
    }

    public Long getId() {
        return id;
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

    public String getAboutMe() {
        return aboutMe;
    }

    public String getInterests() {
        return interests;
    }

    public String getProfileImageUrl() {
        return profileImageUrl;
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }
}