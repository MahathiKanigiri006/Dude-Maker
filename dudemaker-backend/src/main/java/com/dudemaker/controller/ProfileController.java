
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

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.dudemaker.service.SupabaseStorageService;
@RestController
@RequestMapping("/api/profiles")
public class ProfileController {
	private final SupabaseStorageService supabaseStorageService;
    private final ProfileService profileService;
    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;
    private final NotificationService notificationService;
    public ProfileController(
            ProfileService profileService,
            UserRepository userRepository,
            UserSettingsRepository settingsRepository,
            NotificationService notificationService,
            SupabaseStorageService supabaseStorageService) {

        this.profileService = profileService;
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.notificationService = notificationService;
        this.supabaseStorageService = supabaseStorageService;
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


    // Upload a profile image to Supabase Storage.
    @PostMapping("/{userId}/image")
    public ResponseEntity<String> uploadProfileImage(
            @PathVariable Long userId,
            @RequestParam("image") MultipartFile image,
            Authentication authentication) {

        requireSelf(userId, authentication);
        return uploadImageToSupabase(userId, image, "profile");
    }

    // Upload a cover image to Supabase Storage.
    @PostMapping("/{userId}/cover-image")
    public ResponseEntity<String> uploadCoverImage(
            @PathVariable Long userId,
            @RequestParam("image") MultipartFile image,
            Authentication authentication) {

        requireSelf(userId, authentication);
        return uploadImageToSupabase(userId, image, "cover");
    }

    // Shared validation and upload logic.
    private ResponseEntity<String> uploadImageToSupabase(
            Long userId,
            MultipartFile image,
            String imageType) {

        if (image.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body("Please select an image.");
        }

        if (image.getSize() > 15L * 1024 * 1024) {
            return ResponseEntity.badRequest()
                    .body("Image must not exceed 15MB.");
        }

        String contentType = image.getContentType();
        String extension;

        if ("image/jpeg".equals(contentType)) {
            extension = "jpg";
        } else if ("image/png".equals(contentType)) {
            extension = "png";
        } else if ("image/webp".equals(contentType)) {
            extension = "webp";
        } else {
            return ResponseEntity.badRequest()
                    .body("Only JPG, PNG, and WebP images are allowed.");
        }

        try {
            String imageUrl = supabaseStorageService.uploadImage(
                    userId,
                    image.getBytes(),
                    contentType,
                    imageType,
                    extension
            );

            Profile profile = profileService.getProfileEntity(userId);

            if ("profile".equals(imageType)) {
                profile.setProfileImageUrl(imageUrl);
            } else {
                profile.setCoverImageUrl(imageUrl);
            }

            profileService.saveProfileEntity(profile);

            return ResponseEntity.ok(imageUrl);

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ResponseEntity.internalServerError()
                    .body("Image upload was interrupted.");
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body("Failed to upload image to storage.");
        }
    }

}
