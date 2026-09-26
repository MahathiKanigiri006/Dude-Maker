package com.dudemaker.controller;

import com.dudemaker.dto.ProfileRequest;
import com.dudemaker.dto.ProfileResponse;
import com.dudemaker.service.ProfileService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    // CREATE / UPDATE PROFILE
    @PostMapping("/{userId}")
    public ResponseEntity<ProfileResponse> saveProfile(
            @PathVariable Long userId,
            @Valid @RequestBody ProfileRequest request) {

        return ResponseEntity.ok(
                profileService.saveProfile(userId, request)
        );
    }

    // GET PROFILE
    @GetMapping("/{userId}")
    public ResponseEntity<ProfileResponse> getProfile(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                profileService.getProfile(userId)
        );
    }

    // UPDATE PROFILE
    @PutMapping("/{userId}")
    public ResponseEntity<ProfileResponse> updateProfile(
            @PathVariable Long userId,
            @Valid @RequestBody ProfileRequest request) {

        return ResponseEntity.ok(
                profileService.saveProfile(userId, request)
        );
    }

    // DELETE PROFILE
    @DeleteMapping("/{userId}")
    public ResponseEntity<String> deleteProfile(
            @PathVariable Long userId) {

        profileService.deleteProfile(userId);

        return ResponseEntity.ok(
                "Profile deleted successfully"
        );
    }
}