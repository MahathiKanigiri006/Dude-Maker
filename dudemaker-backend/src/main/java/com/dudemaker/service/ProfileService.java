package com.dudemaker.service;

import com.dudemaker.dto.ProfileRequest;
import com.dudemaker.dto.ProfileResponse;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    public ProfileService(
            ProfileRepository profileRepository,
            UserRepository userRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    // CREATE / UPDATE PROFILE
    public ProfileResponse saveProfile(
            Long userId,
            ProfileRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Profile profile = profileRepository
                .findByUser(user)
                .orElse(new Profile());

        profile.setUser(user);
        profile.setDisplayName(request.getDisplayName());
        profile.setAge(request.getAge());
        profile.setGender(request.getGender());
        profile.setCollege(request.getCollege());
        profile.setLocationText(request.getLocationText());
        profile.setLatitude(request.getLatitude());
        profile.setLongitude(request.getLongitude());
        profile.setAboutMe(request.getAboutMe());
        profile.setInterests(request.getInterests());
        profile.setProfileImageUrl(request.getProfileImageUrl());
        profile.setCoverImageUrl(request.getCoverImageUrl());

        Profile saved = profileRepository.save(profile);

        return convertToResponse(saved);
    }

    // GET PROFILE
    public ProfileResponse getProfile(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Profile profile = profileRepository
                .findByUser(user)
                .orElseThrow(() ->
                        new RuntimeException("Profile not found"));

        return convertToResponse(profile);
    }

    // DELETE PROFILE
    public void deleteProfile(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Profile profile = profileRepository
                .findByUser(user)
                .orElseThrow(() ->
                        new RuntimeException("Profile not found"));

        profileRepository.delete(profile);
    }

    // CONVERT ENTITY → RESPONSE
    private ProfileResponse convertToResponse(Profile profile) {

        return new ProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getDisplayName(),
                profile.getAge(),
                profile.getGender(),
                profile.getCollege(),
                profile.getLocationText(),
                profile.getAboutMe(),
                profile.getInterests(),
                profile.getProfileImageUrl(),
                profile.getCoverImageUrl()
        );
    }
}