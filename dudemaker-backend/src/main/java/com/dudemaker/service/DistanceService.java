package com.dudemaker.service;

import com.dudemaker.dto.DistanceResponse;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class DistanceService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    public DistanceService(
            ProfileRepository profileRepository,
            UserRepository userRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    public DistanceResponse getDistance(Long targetUserId) {

        // =====================================================
        // CURRENT USER
        // =====================================================

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User currentUser =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );


        // =====================================================
        // TARGET USER
        // =====================================================

        User targetUser =
                userRepository
                        .findById(targetUserId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Target user not found"
                                )
                        );


        // =====================================================
        // PROFILES
        // =====================================================

        Profile currentProfile =
                profileRepository
                        .findByUser(currentUser)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Your profile was not found"
                                )
                        );

        Profile targetProfile =
                profileRepository
                        .findByUser(targetUser)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Target profile was not found"
                                )
                        );


        // =====================================================
        // CHECK LOCATION
        // =====================================================

        if (
                currentProfile.getLatitude() == null ||
                currentProfile.getLongitude() == null
        ) {

            throw new RuntimeException(
                    "Your location is not available."
            );
        }

        if (
                targetProfile.getLatitude() == null ||
                targetProfile.getLongitude() == null
        ) {

            throw new RuntimeException(
                    "This user's location is not available."
            );
        }


        // =====================================================
        // CALCULATE DISTANCE
        // =====================================================

        double distance = calculateDistance(

                currentProfile.getLatitude().doubleValue(),
                currentProfile.getLongitude().doubleValue(),

                targetProfile.getLatitude().doubleValue(),
                targetProfile.getLongitude().doubleValue()

        );


        distance =
                Math.round(distance * 10.0) / 10.0;


        // =====================================================
        // ESTIMATED TRAVEL TIMES
        // =====================================================

        /*
         * These are approximate estimates based on
         * average speeds.
         *
         * Driving  : 35 km/h
         * Walking  : 5 km/h
         * Biking   : 15 km/h
         */

        int drivingMinutes =
                calculateMinutes(distance, 35.0);

        int walkingMinutes =
                calculateMinutes(distance, 5.0);

        int bikingMinutes =
                calculateMinutes(distance, 15.0);


        // =====================================================
        // RESPONSE
        // =====================================================

        return new DistanceResponse(

                targetUser.getId(),

                targetProfile.getDisplayName(),

                distance,

                drivingMinutes,

                walkingMinutes,

                bikingMinutes

        );
    }


    // =========================================================
    // HAVERSINE DISTANCE
    // =========================================================

    private double calculateDistance(

            double lat1,
            double lon1,
            double lat2,
            double lon2) {

        final double EARTH_RADIUS_KM = 6371.0;

        double dLat =
                Math.toRadians(lat2 - lat1);

        double dLon =
                Math.toRadians(lon2 - lon1);


        double a =

                Math.sin(dLat / 2)
                        * Math.sin(dLat / 2)

                +

                Math.cos(
                        Math.toRadians(lat1)
                )

                *

                Math.cos(
                        Math.toRadians(lat2)
                )

                *

                Math.sin(dLon / 2)
                        * Math.sin(dLon / 2);


        double c =
                2 * Math.atan2(
                        Math.sqrt(a),
                        Math.sqrt(1 - a)
                );


        return EARTH_RADIUS_KM * c;
    }


    // =========================================================
    // TRAVEL TIME
    // =========================================================

    private int calculateMinutes(
            double distanceKm,
            double speedKmPerHour) {

        if (distanceKm <= 0) {
            return 0;
        }

        double hours =
                distanceKm / speedKmPerHour;

        return Math.max(
                1,
                (int) Math.round(hours * 60)
        );
    }
}