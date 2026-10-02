package com.dudemaker.service;

import com.dudemaker.dto.NearbyUserResponse;
import com.dudemaker.entity.User;
import com.dudemaker.repository.NearbyUserView;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional(readOnly = true)
    public List<NearbyUserResponse> getNearbyUsers(Double radiusKm) {

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        String email = authentication.getName();

        // Get current user
        User currentUser =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));

        // Convert kilometers to meters
        double radiusMeters = radiusKm * 1000.0;

        // PostGIS handles:
        // 1. Checking current user's location
        // 2. Radius filtering
        // 3. Distance calculation
        // 4. Blocked-user filtering
        // 5. Sorting by distance
        List<NearbyUserView> nearbyUsers =
                profileRepository.findNearbyUsers(
                        currentUser.getId(),
                        radiusMeters
                );

        // Convert database projection to existing DTO
        return nearbyUsers.stream()
                .map(this::convertToResponse)
                .toList();
    }

    private NearbyUserResponse convertToResponse(
            NearbyUserView user) {

        return new NearbyUserResponse(
                user.getUserId(),
                user.getDisplayName(),
                user.getAge(),
                user.getGender(),
                user.getCollege(),
                user.getLocationText(),
                user.getInterests(),
                user.getProfileImageUrl(),
                Math.round(user.getDistanceKm() * 10.0) / 10.0
        );
    }
}