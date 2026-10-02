package com.dudemaker.repository;

public interface NearbyUserView {

    Long getUserId();

    String getDisplayName();

    Integer getAge();

    String getGender();

    String getCollege();

    String getLocationText();

    String getInterests();

    String getProfileImageUrl();

    Double getDistanceKm();
}