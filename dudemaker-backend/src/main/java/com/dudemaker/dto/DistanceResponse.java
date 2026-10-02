package com.dudemaker.dto;

public class DistanceResponse {

    private Long userId;
    private String displayName;

    private Double distanceKm;

    private Integer drivingMinutes;
    private Integer walkingMinutes;
    private Integer bikingMinutes;

    public DistanceResponse() {
    }

    public DistanceResponse(
            Long userId,
            String displayName,
            Double distanceKm,
            Integer drivingMinutes,
            Integer walkingMinutes,
            Integer bikingMinutes) {

        this.userId = userId;
        this.displayName = displayName;
        this.distanceKm = distanceKm;
        this.drivingMinutes = drivingMinutes;
        this.walkingMinutes = walkingMinutes;
        this.bikingMinutes = bikingMinutes;
    }

    public Long getUserId() {
        return userId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }

    public Integer getDrivingMinutes() {
        return drivingMinutes;
    }

    public Integer getWalkingMinutes() {
        return walkingMinutes;
    }

    public Integer getBikingMinutes() {
        return bikingMinutes;
    }
}