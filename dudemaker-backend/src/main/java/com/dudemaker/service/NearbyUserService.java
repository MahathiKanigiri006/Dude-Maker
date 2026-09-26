package com.dudemaker.service;

import com.dudemaker.dto.NearbyUserResponse;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class NearbyUserService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    public NearbyUserService(
            ProfileRepository profileRepository,
            UserRepository userRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    public List<NearbyUserResponse> getNearbyUsers(Double radiusKm) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Profile currentProfile = profileRepository.findByUser(currentUser)
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        if (currentProfile.getLatitude() == null ||
            currentProfile.getLongitude() == null) {

            throw new RuntimeException(
                    "Your location is not available. Please update your profile.");
        }

        double currentLat = currentProfile.getLatitude().doubleValue();
        double currentLon = currentProfile.getLongitude().doubleValue();

        List<Profile> profiles = profileRepository.findAll();

        List<NearbyUserResponse> nearbyUsers = new ArrayList<>();

        for (Profile profile : profiles) {

            if (profile.getUser() == null) {
                continue;
            }

            if (profile.getUser().getId().equals(currentUser.getId())) {
                continue;
            }

            if (profile.getLatitude() == null ||
                profile.getLongitude() == null) {
                continue;
            }

            double distance = calculateDistance(
                    currentLat,
                    currentLon,
                    profile.getLatitude().doubleValue(),
                    profile.getLongitude().doubleValue()
            );

            if (distance <= radiusKm) {

                nearbyUsers.add(
                        new NearbyUserResponse(
                                profile.getUser().getId(),
                                profile.getDisplayName(),
                                profile.getAge(),
                                profile.getGender(),
                                profile.getCollege(),
                                profile.getLocationText(),
                                profile.getInterests(),
                                profile.getProfileImageUrl(),
                                Math.round(distance * 10.0) / 10.0
                        )
                );
            }
        }

        nearbyUsers.sort(
                Comparator.comparing(NearbyUserResponse::getDistanceKm)
        );

        return nearbyUsers;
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
                +
                Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2)
                * Math.sin(dLon / 2);

        double c =
                2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS_KM * c;
    }
}