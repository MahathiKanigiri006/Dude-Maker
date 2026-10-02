package com.dudemaker.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class ProfileRequest {

    @NotBlank(message = "Display name is required")
    @Size(
        min = 2,
        max = 50,
        message = "Display name must be between 2 and 50 characters"
    )
    private String displayName;


    @NotNull(message = "Age is required")
    @jakarta.validation.constraints.Min(
        value = 13,
        message = "Age must be at least 13"
    )
    @jakarta.validation.constraints.Max(
        value = 100,
        message = "Age must not exceed 100"
    )
    private Integer age;


    @NotBlank(message = "Gender is required")
    @Size(
        max = 30,
        message = "Gender must not exceed 30 characters"
    )
    private String gender;


    @Size(
        max = 150,
        message = "College must not exceed 150 characters"
    )
    private String college;


    @NotBlank(message = "Location is required")
    @Size(
        min = 2,
        max = 150,
        message = "Location must be between 2 and 150 characters"
    )
    private String locationText;


    @DecimalMin(
        value = "-90.0",
        message = "Latitude must be between -90 and 90"
    )
    @DecimalMax(
        value = "90.0",
        message = "Latitude must be between -90 and 90"
    )
    private BigDecimal latitude;


    @DecimalMin(
        value = "-180.0",
        message = "Longitude must be between -180 and 180"
    )
    @DecimalMax(
        value = "180.0",
        message = "Longitude must be between -180 and 180"
    )
    private BigDecimal longitude;


    @Size(
        max = 500,
        message = "About me must not exceed 500 characters"
    )
    private String aboutMe;


    @Size(
        max = 1000,
        message = "Interests must not exceed 1000 characters"
    )
    private String interests;


    @Size(
        max = 500,
        message = "Profile image URL must not exceed 500 characters"
    )
    private String profileImageUrl;


    @Size(
        max = 500,
        message = "Cover image URL must not exceed 500 characters"
    )
    private String coverImageUrl;


    public ProfileRequest() {
    }


    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }


    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }


    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }


    public String getCollege() {
        return college;
    }

    public void setCollege(String college) {
        this.college = college;
    }


    public String getLocationText() {
        return locationText;
    }

    public void setLocationText(String locationText) {
        this.locationText = locationText;
    }


    public BigDecimal getLatitude() {
        return latitude;
    }

    public void setLatitude(BigDecimal latitude) {
        this.latitude = latitude;
    }


    public BigDecimal getLongitude() {
        return longitude;
    }

    public void setLongitude(BigDecimal longitude) {
        this.longitude = longitude;
    }


    public String getAboutMe() {
        return aboutMe;
    }

    public void setAboutMe(String aboutMe) {
        this.aboutMe = aboutMe;
    }


    public String getInterests() {
        return interests;
    }

    public void setInterests(String interests) {
        this.interests = interests;
    }


    public String getProfileImageUrl() {
        return profileImageUrl;
    }

    public void setProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }


    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public void setCoverImageUrl(String coverImageUrl) {
        this.coverImageUrl = coverImageUrl;
    }
}