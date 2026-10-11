
package com.dudemaker.controller;
import com.dudemaker.entity.Notification;
import com.dudemaker.dto.ProfileRequest;
import com.dudemaker.dto.ProfileResponse;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;
import com.dudemaker.entity.UserSettings;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.repository.UserSettingsRepository;
import com.dudemaker.service.ProfileService;
import com.dudemaker.service.NotificationService;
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
    private final UserSettingsRepository settingsRepository;
    private final NotificationService notificationService;
    public ProfileController(
            ProfileService profileService,
            UserRepository userRepository,
            UserSettingsRepository settingsRepository,
            NotificationService notificationService) {

        this.profileService = profileService;
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.notificationService = notificationService;
    }

    // Get the authenticated user.
    private User currentUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in."
            );
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found."
                ));
    }

    // Allow profile modifications only by the profile owner.
    private User requireSelf(
            Long userId,
            Authentication authentication) {

        User me = currentUser(authentication);

        if (!me.getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only change your own profile."
            );
        }

        return me;
    }

    // Check whether the profile owner allows their profile to be viewed.
    private boolean isProfileVisible(User user) {
        if (user.getEmail() == null) {
            return false;
        }

        UserSettings settings = settingsRepository
                .findByUserEmail(user.getEmail())
                .orElse(null);

        // Preserve existing behavior for users without settings.
        return settings == null || settings.isVisibility();
    }

    // Create a profile.
    @PostMapping("/{userId}")
    public ResponseEntity<ProfileResponse> saveProfile(
            @PathVariable Long userId,
            @Valid @RequestBody ProfileRequest request,
            Authentication authentication) {

        requireSelf(userId, authentication);

        return ResponseEntity.ok(
                profileService.saveProfile(userId, request)
        );
    }

    // Get a profile, enforcing its owner's visibility preference.
    @GetMapping("/{userId}")
    public ResponseEntity<ProfileResponse> getProfile(
            @PathVariable Long userId,
            Authentication authentication) {

        User me = currentUser(authentication);

        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User or profile not found."
                ));

        // Preserve profile visibility settings.
        if (!me.getId().equals(target.getId())
                && !isProfileVisible(target)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User or profile not found."
            );
        }

        ProfileResponse profile = profileService.getProfile(userId);


        // Notify the profile owner only if Profile Interactions is enabled.
        if (!me.getId().equals(target.getId())) {


		boolean notificationsEnabled = me.getEmail() != null
		        && settingsRepository
		                .findByUserEmail(me.getEmail())
		                .map(UserSettings::isConns)
		                .orElse(true);


            if (notificationsEnabled) {
                Notification notification = new Notification();
                notification.setUser(target);
                notification.setActorUser(me);
                notification.setType("PROFILE_VIEW");
                notification.setTitle("Profile Viewed");

                String viewerName = profileService
                        .getProfile(me.getId())
                        .getDisplayName();

                if (viewerName == null || viewerName.isBlank()) {
                    viewerName = me.getEmail().split("@")[0];
                }

                notification.setMessage(
                        viewerName + " viewed your profile"
                );
                notification.setRead(false);
                notification.setPending(false);

                notificationService.createNotification(notification);
            }
        }


        return ResponseEntity.ok(profile);
    }

    // Update a profile.
    @PutMapping("/{userId}")
    public ResponseEntity<ProfileResponse> updateProfile(
            @PathVariable Long userId,
            @Valid @RequestBody ProfileRequest request,
            Authentication authentication) {

        requireSelf(userId, authentication);

        return ResponseEntity.ok(
                profileService.saveProfile(userId, request)
        );
    }

    // Delete a profile.
    @DeleteMapping("/{userId}")
    public ResponseEntity<String> deleteProfile(
            @PathVariable Long userId,
            Authentication authentication) {

        requireSelf(userId, authentication);

        profileService.deleteProfile(userId);

        return ResponseEntity.ok("Profile deleted successfully.");
    }

    // Upload a profile image.
    @PostMapping("/{userId}/image")
    public ResponseEntity<String> uploadProfileImage(
            @PathVariable Long userId,
            @RequestParam("image") MultipartFile image,
            Authentication authentication) {

        requireSelf(userId, authentication);

        try {
            if (image.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("Please select an image.");
            }

            String contentType = image.getContentType();

            if (!"image/jpeg".equals(contentType)
                    && !"image/png".equals(contentType)) {

                return ResponseEntity.badRequest()
                        .body("Only JPG and PNG images are allowed.");
            }

            if (image.getSize() > 5 * 1024 * 1024) {
                return ResponseEntity.badRequest()
                        .body("Image must be smaller than 5MB.");
            }

            Path uploadPath = Paths.get("uploads/profile");
            Files.createDirectories(uploadPath);

            String extension =
                    "image/png".equals(contentType) ? ".png" : ".jpg";

            String fileName = userId + "_"
                    + UUID.randomUUID() + extension;

            Files.copy(
                    image.getInputStream(),
                    uploadPath.resolve(fileName),
                    StandardCopyOption.REPLACE_EXISTING
            );

            String imageUrl = "/uploads/profile/" + fileName;

            Profile profile =
                    profileService.getProfileEntity(userId);

            profile.setProfileImageUrl(imageUrl);
            profileService.saveProfileEntity(profile);

            return ResponseEntity.ok(imageUrl);

        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body("Failed to upload image.");
        }
    }
}
