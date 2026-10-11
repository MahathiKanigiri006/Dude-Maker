
package com.dudemaker.service;

import com.dudemaker.dto.DistanceResponse;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;
import com.dudemaker.entity.UserSettings;
import com.dudemaker.repository.BlockedUserRepository;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.repository.UserSettingsRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DistanceService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;
    private final BlockedUserRepository blockedUserRepository;

    public DistanceService(
            ProfileRepository profileRepository,
            UserRepository userRepository,
            UserSettingsRepository settingsRepository,
            BlockedUserRepository blockedUserRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.blockedUserRepository = blockedUserRepository;
    }

    @Transactional(readOnly = true)
    public DistanceResponse getDistance(Long targetUserId) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || "anonymousUser".equals(authentication.getName())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in."
            );
        }

        User currentUser = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found."
                ));

        if (targetUserId == null
                || currentUser.getId().equals(targetUserId)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid target user."
            );
        }

        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Target user not found."
                ));

        // Hide distance if either user has blocked the other.
        if (blockedUserRepository.countBlockBetweenUsers(
                currentUser.getId(),
                targetUser.getId()) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Distance information is not available."
            );
        }

        UserSettings targetSettings = targetUser.getEmail() == null
                ? null
                : settingsRepository
                        .findByUserEmail(targetUser.getEmail())
                        .orElse(null);

        if (targetSettings != null
                && (!targetSettings.isVisibility()
                    || !targetSettings.isDiscovery())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Distance information is not available."
            );
        }

        Profile currentProfile = profileRepository
                .findByUser(currentUser)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Your profile was not found."
                ));

        Profile targetProfile = profileRepository
                .findByUser(targetUser)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Target profile was not found."
                ));

        if (currentProfile.getLatitude() == null
                || currentProfile.getLongitude() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Your location is not available."
            );
        }

        if (targetProfile.getLatitude() == null
                || targetProfile.getLongitude() == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "This user's location is not available."
            );
        }

        double distance = calculateDistance(
                currentProfile.getLatitude().doubleValue(),
                currentProfile.getLongitude().doubleValue(),
                targetProfile.getLatitude().doubleValue(),
                targetProfile.getLongitude().doubleValue()
        );

        boolean locationPrivacyEnabled = targetSettings == null
                || targetSettings.isLocation();

        distance = locationPrivacyEnabled
                ? Math.round(distance)
                : Math.round(distance * 10.0) / 10.0;

        int drivingMinutes = calculateMinutes(distance, 35.0);
        int walkingMinutes = calculateMinutes(distance, 5.0);
        int bikingMinutes = calculateMinutes(distance, 15.0);

        return new DistanceResponse(
                targetUser.getId(),
                targetProfile.getDisplayName(),
                distance,
                drivingMinutes,
                walkingMinutes,
                bikingMinutes
        );
    }

    private double calculateDistance(
            double lat1,
            double lon1,
            double lat2,
            double lon2) {

        final double EARTH_RADIUS_KM = 6371.0;

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2)
                * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(
                Math.sqrt(a),
                Math.sqrt(Math.max(0.0, 1.0 - a))
        );

        return EARTH_RADIUS_KM * c;
    }

    private int calculateMinutes(
            double distanceKm,
            double speedKmPerHour) {

        if (distanceKm <= 0) {
            return 0;
        }

        return Math.max(
                1,
                (int) Math.round(
                        distanceKm / speedKmPerHour * 60
                )
        );
    }
}
