package com.dudemaker.controller;

import com.dudemaker.dto.ProfileRequest;
import com.dudemaker.dto.ProfileResponse;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;
import com.dudemaker.repository.BlockedUserRepository;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.service.ProfileService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {

    private final ProfileService profileService;
    private final UserRepository userRepository;
    private final BlockedUserRepository blockedUserRepository;

    public ProfileController(
            ProfileService profileService,
            UserRepository userRepository,
            BlockedUserRepository blockedUserRepository) {

        this.profileService = profileService;
        this.userRepository = userRepository;
        this.blockedUserRepository = blockedUserRepository;
    }


    // =========================================================
    // GET CURRENT USER
    // =========================================================

    private User currentUser(
            Authentication authentication) {

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"));
    }


    // =========================================================
    // REQUIRE CURRENT USER
    // =========================================================

    private User requireSelf(
            Long userId,
            Authentication authentication) {

        User me =
                currentUser(authentication);

        if (!me.getId().equals(userId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only change your own profile"
            );
        }

        return me;
    }


    // =========================================================
    // CREATE / UPDATE PROFILE
    // =========================================================

    @PostMapping("/{userId}")
    public ResponseEntity<ProfileResponse> saveProfile(

            @PathVariable Long userId,

            @Valid
            @RequestBody ProfileRequest request,

            Authentication authentication) {

        requireSelf(
                userId,
                authentication
        );

        return ResponseEntity.ok(
                profileService.saveProfile(
                        userId,
                        request
                )
        );
    }


    // =========================================================
    // GET PROFILE
    // =========================================================

    @GetMapping("/{userId}")
    public ResponseEntity<ProfileResponse> getProfile(

            @PathVariable Long userId,

            Authentication authentication) {

        User me =
                currentUser(authentication);


        // =====================================================
        // OWN PROFILE
        // =====================================================

        if (me.getId().equals(userId)) {

            return ResponseEntity.ok(
                    profileService.getProfile(userId)
            );
        }


        // =====================================================
        // OTHER USER PROFILE
        // =====================================================

        // First make sure the requested user exists.
        User requestedUser =
                userRepository.findById(userId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"));


        /*
         * Check BOTH directions with one query:
         *
         * me -> requestedUser
         *
         * requestedUser -> me
         */
        boolean blocked =
                blockedUserRepository
                        .countBlockBetweenUsers(
                                me.getId(),
                                requestedUser.getId()
                        ) > 0;


        if (blocked) {

            throw new RuntimeException(
                    "This user's profile is unavailable."
            );
        }


        return ResponseEntity.ok(
                profileService.getProfile(userId)
        );
    }


    // =========================================================
    // UPDATE PROFILE
    // =========================================================

    @PutMapping("/{userId}")
    public ResponseEntity<ProfileResponse> updateProfile(

            @PathVariable Long userId,

            @Valid
            @RequestBody ProfileRequest request,

            Authentication authentication) {

        requireSelf(
                userId,
                authentication
        );

        return ResponseEntity.ok(
                profileService.saveProfile(
                        userId,
                        request
                )
        );
    }


    // =========================================================
    // DELETE PROFILE
    // =========================================================

    @DeleteMapping("/{userId}")
    public ResponseEntity<String> deleteProfile(

            @PathVariable Long userId,

            Authentication authentication) {

        requireSelf(
                userId,
                authentication
        );

        profileService.deleteProfile(userId);

        return ResponseEntity.ok(
                "Profile deleted successfully"
        );
    }


    // =========================================================
    // UPLOAD PROFILE IMAGE
    // =========================================================

    @PostMapping("/{userId}/image")
    public ResponseEntity<String> uploadProfileImage(

            @PathVariable Long userId,

            @RequestParam("image")
            MultipartFile image,

            Authentication authentication) {

        requireSelf(
                userId,
                authentication
        );

        try {

            if (image.isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Please select an image."
                        );
            }


            String contentType =
                    image.getContentType();


            if (!"image/jpeg".equals(contentType)
                    && !"image/png".equals(contentType)) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Only JPG and PNG images are allowed."
                        );
            }


            if (image.getSize() > 5 * 1024 * 1024) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Image must be smaller than 5MB."
                        );
            }


            Path uploadPath =
                    Paths.get("uploads/profile");


            if (!Files.exists(uploadPath)) {

                Files.createDirectories(
                        uploadPath
                );
            }


            String extension =
                    "image/png".equals(contentType)
                            ? ".png"
                            : ".jpg";


            String fileName =
                    userId +
                    "_" +
                    UUID.randomUUID() +
                    extension;


            Files.copy(
                    image.getInputStream(),
                    uploadPath.resolve(fileName),
                    StandardCopyOption.REPLACE_EXISTING
            );


            String imageUrl =
                    "/uploads/profile/" +
                    fileName;


            Profile profile =
                    profileService
                            .getProfileEntity(userId);


            profile.setProfileImageUrl(
                    imageUrl
            );


            profileService
                    .saveProfileEntity(profile);


            return ResponseEntity.ok(
                    imageUrl
            );


        } catch (IOException e) {

            return ResponseEntity
                    .internalServerError()
                    .body(
                            "Failed to upload image."
                    );
        }
    }
}