
package com.dudemaker.service;

import com.dudemaker.dto.NearbyUserResponse;
import com.dudemaker.entity.User;
import com.dudemaker.entity.UserSettings;
import com.dudemaker.repository.BlockedUserRepository;
import com.dudemaker.repository.NearbyUserView;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.repository.UserSettingsRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NearbyUserService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final UserSettingsRepository userSettingsRepository;
    private final BlockedUserRepository blockedUserRepository;

    public NearbyUserService(
            ProfileRepository profileRepository,
            UserRepository userRepository,
            UserSettingsRepository userSettingsRepository,
            BlockedUserRepository blockedUserRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.userSettingsRepository = userSettingsRepository;
        this.blockedUserRepository = blockedUserRepository;
    }

    @Transactional(readOnly = true)
    public List<NearbyUserResponse> getNearbyUsers(Double radiusKm) {

        if (radiusKm == null
                || !Double.isFinite(radiusKm)
                || radiusKm <= 0
                || radiusKm > 500) {

            throw new IllegalArgumentException(
                    "Radius must be greater than 0 and at most 500 km.");
        }

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {

            throw new org.springframework.security.authentication
                    .AuthenticationCredentialsNotFoundException(
                            "User is not authenticated.");
        }

        String email = authentication.getName();

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Authenticated user was not found."));

        double radiusMeters = radiusKm * 1000.0;

        List<NearbyUserView> nearbyUsers =
                profileRepository.findNearbyUsers(
                        currentUser.getId(),
                        radiusMeters);

        return nearbyUsers.stream()
                .filter(this::isNearbyDiscoveryEnabled)
                .map(nearbyUser ->
                        convertToResponse(nearbyUser, currentUser.getId()))
                .toList();
    }

    private boolean isNearbyDiscoveryEnabled(NearbyUserView nearbyUser) {

        return userRepository.findById(nearbyUser.getUserId())
                .map(user -> userSettingsRepository
                        .findByUserEmail(user.getEmail())
                        .map(UserSettings::isDiscovery)
                        .orElse(true))
                .orElse(false);
    }

    private NearbyUserResponse convertToResponse(
            NearbyUserView nearbyUser,
            Long viewerId) {

        User user = userRepository.findById(nearbyUser.getUserId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Nearby user was not found."));

        UserSettings settings = userSettingsRepository
                .findByUserEmail(user.getEmail())
                .orElse(null);

        Double distanceKm = nearbyUser.getDistanceKm();

        boolean blockedEitherWay =
                blockedUserRepository.countBlockBetweenUsers(
                        viewerId,
                        nearbyUser.getUserId()) > 0;

        // Hide distance if either user has blocked the other.
        if (blockedEitherWay) {
            distanceKm = null;
        } else if (distanceKm != null) {

            // Preserve the existing location privacy behavior.
            if (settings != null && settings.isLocation()) {
                distanceKm = (double) Math.round(distanceKm);
            } else {
                distanceKm =
                        Math.round(distanceKm * 10.0) / 10.0;
            }
        }

        return new NearbyUserResponse(
                nearbyUser.getUserId(),
                nearbyUser.getDisplayName(),
                nearbyUser.getAge(),
                nearbyUser.getGender(),
                nearbyUser.getCollege(),
                nearbyUser.getLocationText(),
                nearbyUser.getInterests(),
                nearbyUser.getProfileImageUrl(),
                distanceKm
        );
    }
}