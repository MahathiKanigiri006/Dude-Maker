
package com.dudemaker.service;

import java.time.LocalDate;
import java.time.Period;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.dudemaker.dto.ProfileRequest;
import com.dudemaker.dto.ProfileResponse;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;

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
    @Transactional
    public ProfileResponse saveProfile(
            Long userId,
            ProfileRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Profile profile = profileRepository.findByUserId(userId)
                .orElse(null);

        if (profile == null) {
            profile = new Profile();
            profile.setUser(user);
        }

        // SAVE DOB AND CALCULATE AGE
        LocalDate dob = request.getDob();

        System.out.println("Received DOB from frontend: " + dob);
        System.out.println("Previous DOB in database: " + user.getDob());

        if (dob != null) {

            if (dob.isAfter(LocalDate.now())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Date of birth cannot be in the future.");
            }

            int calculatedAge = Period.between(
                    dob, LocalDate.now()).getYears();

            if (calculatedAge < 13 || calculatedAge > 100) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Age must be between 13 and 100.");
            }

            user.setDob(dob);
            userRepository.save(user);

            System.out.println("Updated DOB saved: " + user.getDob());

            profile.setAge(calculatedAge);

        } else {
            // Keep the existing DOB if an older client omits it.
            if (user.getDob() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Date of birth is required.");
            }

            int calculatedAge = Period.between(
                    user.getDob(), LocalDate.now()).getYears();

            if (calculatedAge < 13 || calculatedAge > 100) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Age must be between 13 and 100.");
            }

            profile.setAge(calculatedAge);
        }

        // UPDATE PROFILE FIELDS
        profile.setDisplayName(request.getDisplayName());
        profile.setGender(request.getGender());
        profile.setCollege(request.getCollege());
        profile.setLocationText(request.getLocationText());
        profile.setLatitude(request.getLatitude());
        profile.setLongitude(request.getLongitude());
        profile.setAboutMe(request.getAboutMe());
        profile.setInterests(request.getInterests());

        // Preserve existing image URLs if omitted.
        if (request.getProfileImageUrl() != null) {
            profile.setProfileImageUrl(
                    request.getProfileImageUrl());
        }

        if (request.getCoverImageUrl() != null) {
            profile.setCoverImageUrl(
                    request.getCoverImageUrl());
        }

        // SAVE PROFILE
        Profile saved = profileRepository.save(profile);

        // SYNC POSTGIS LOCATION
        if (request.getLatitude() != null
                && request.getLongitude() != null) {
            profileRepository.updatePostgisLocation(
                    userId,
                    request.getLatitude(),
                    request.getLongitude());
        }

        return convertToResponse(saved);
    }

    // SAVE PROFILE ENTITY
    public Profile saveProfileEntity(Profile profile) {
        return profileRepository.save(profile);
    }

    // GET PROFILE
    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        Profile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Profile not found"));

        return convertToResponse(profile);
    }

    // DELETE PROFILE
    @Transactional
    public void deleteProfile(Long userId) {
        Profile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException(
                        "Profile not found"));

        profileRepository.delete(profile);
    }

    // GET PROFILE ENTITY
    @Transactional(readOnly = true)
    public Profile getProfileEntity(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException(
                        "Profile not found"));
    }

    // CONVERT ENTITY TO RESPONSE
    private ProfileResponse convertToResponse(Profile profile) {

        User user = profile.getUser();

        Integer calculatedAge = profile.getAge();

        if (user.getDob() != null) {
            calculatedAge = Period.between(
                    user.getDob(), LocalDate.now()).getYears();
        }

        return new ProfileResponse(
                profile.getId(),
                user.getId(),
                profile.getDisplayName(),
                calculatedAge,
                user.getDob(),
                profile.getGender(),
                profile.getCollege(),
                profile.getLocationText(),
                profile.getAboutMe(),
                profile.getInterests(),
                profile.getProfileImageUrl(),
                profile.getCoverImageUrl());
    }
}
