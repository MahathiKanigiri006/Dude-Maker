package com.dudemaker.service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.dudemaker.dto.ProfileRequest;
import com.dudemaker.dto.ProfileResponse;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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


    // =========================================================
    // CREATE / UPDATE PROFILE
    // =========================================================

    @Transactional
    public ProfileResponse saveProfile(
            Long userId,
            ProfileRequest request) {

        Profile profile =
                profileRepository.findByUserId(userId)
                        .orElse(null);


        // =====================================================
        // CREATE PROFILE IF IT DOES NOT EXIST
        // =====================================================

        if (profile == null) {

            User user =
                    userRepository.findById(userId)
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "User not found"));

            profile = new Profile();

            profile.setUser(user);
        }


        // =====================================================
        // UPDATE PROFILE FIELDS
        // =====================================================

        profile.setDisplayName(
                request.getDisplayName());

        profile.setAge(
                request.getAge());

        profile.setGender(
                request.getGender());

        profile.setCollege(
                request.getCollege());

        profile.setLocationText(
                request.getLocationText());

        profile.setLatitude(
                request.getLatitude());

        profile.setLongitude(
                request.getLongitude());

        profile.setAboutMe(
                request.getAboutMe());

        profile.setInterests(
                request.getInterests());

        profile.setProfileImageUrl(
                request.getProfileImageUrl());

        profile.setCoverImageUrl(
                request.getCoverImageUrl());


        // =====================================================
        // SAVE PROFILE
        // =====================================================

        Profile saved =
                profileRepository.save(profile);


        // =====================================================
        // SYNC POSTGIS LOCATION
        // =====================================================

        if (request.getLatitude() != null
                && request.getLongitude() != null) {

            profileRepository.updatePostgisLocation(
                    userId,
                    request.getLatitude(),
                    request.getLongitude()
            );
        }


        return convertToResponse(saved);
    }


    // =========================================================
    // SAVE PROFILE ENTITY
    // =========================================================

    public Profile saveProfileEntity(Profile profile) {

        return profileRepository.save(profile);
    }


    // =========================================================
    // GET PROFILE
    // =========================================================

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {

        Profile profile =
                profileRepository.findByUserId(userId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Profile not found"
                                ));

        return convertToResponse(profile);
    }


    // =========================================================
    // DELETE PROFILE
    // =========================================================

    @Transactional
    public void deleteProfile(Long userId) {

        Profile profile =
                profileRepository.findByUserId(userId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Profile not found"));

        profileRepository.delete(profile);
    }


    // =========================================================
    // GET PROFILE ENTITY
    // =========================================================

    @Transactional(readOnly = true)
    public Profile getProfileEntity(Long userId) {

        return profileRepository.findByUserId(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Profile not found"));
    }


    // =========================================================
    // CONVERT ENTITY → RESPONSE
    // =========================================================

    private ProfileResponse convertToResponse(
            Profile profile) {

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