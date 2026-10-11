package com.dudemaker.controller;

import com.dudemaker.dto.BlockedProfileView;
import com.dudemaker.entity.BlockedUser;
import com.dudemaker.entity.User;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.service.BlockedUserService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/blocks")
public class BlockedUserController {

    private final BlockedUserService blockedUserService;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    public BlockedUserController(
            BlockedUserService blockedUserService,
            UserRepository userRepository,
            ProfileRepository profileRepository) {

        this.blockedUserService = blockedUserService;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }


    // =========================================================
    // CURRENT USER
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
    // BLOCK USER
    // =========================================================

    @PostMapping("/{userId}")
    public ResponseEntity<String> blockUser(

            @PathVariable Long userId,

            Authentication authentication) {

        User me =
                currentUser(authentication);


        if (me.getId().equals(userId)) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "You cannot block yourself"
                    );
        }


        User userToBlock =
                userRepository
                        .findById(userId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User to block not found"));


        if (blockedUserService
                .isBlocked(me, userToBlock)) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "User is already blocked"
                    );
        }


        BlockedUser blockedUser =
                new BlockedUser();

        blockedUser.setBlocker(me);
        blockedUser.setBlocked(userToBlock);


        blockedUserService
                .blockUser(blockedUser);


        return ResponseEntity.ok(
                "User blocked successfully"
        );
    }


    // =========================================================
    // GET BLOCKED USERS
    // =========================================================

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>>
    getBlockedUsers(
            Authentication authentication) {

        User me =
                currentUser(authentication);


        List<BlockedUser> blockedUsers =
                blockedUserService
                        .getBlockedUsers(me);


        List<Long> ids =
                blockedUsers.stream()
                        .map(b ->
                                b.getBlocked().getId())
                        .toList();


        Map<Long, BlockedProfileView> profiles =
                new HashMap<>();


        if (!ids.isEmpty()) {

            for (
                    BlockedProfileView v :
                    profileRepository
                            .findBlockedProfiles(ids)
            ) {

                profiles.put(
                        v.getUserId(),
                        v
                );
            }
        }


        List<Map<String, Object>> response =
                blockedUsers.stream()
                        .map(block -> {

                            User blockedUser =
                                    block.getBlocked();

                            BlockedProfileView p =
                                    profiles.get(
                                            blockedUser.getId()
                                    );


                            Map<String, Object> blocked =
                                    new HashMap<>();

                            blocked.put(
                                    "id",
                                    blockedUser.getId()
                            );

                            blocked.put(
                                    "email",
                                    blockedUser.getEmail()
                            );


                            if (p != null) {

                                Map<String, Object>
                                        profileData =
                                        new HashMap<>();

                                profileData.put(
                                        "displayName",
                                        p.getDisplayName()
                                );

                                profileData.put(
                                        "age",
                                        p.getAge()
                                );

                                profileData.put(
                                        "locationText",
                                        p.getLocationText()
                                );

                                profileData.put(
                                        "profileImageUrl",
                                        p.getProfileImageUrl()
                                );


                                blocked.put(
                                        "profile",
                                        profileData
                                );
                            }


                            Map<String, Object> result =
                                    new HashMap<>();

                            result.put(
                                    "id",
                                    block.getId()
                            );

                            result.put(
                                    "createdAt",
                                    block.getCreatedAt()
                            );

                            result.put(
                                    "blocked",
                                    blocked
                            );


                            return result;

                        })
                        .toList();


        return ResponseEntity.ok(response);
    }


    // =========================================================
    // CHECK BLOCK STATUS
    // =========================================================

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Boolean>> isBlocked(
            @PathVariable Long userId,
            Authentication authentication) {

        User me = currentUser(authentication);

        User otherUser = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        boolean blockedByMe =
                blockedUserService.isBlocked(me, otherUser);

        boolean blockedEitherWay =
                blockedByMe
                || blockedUserService.isBlocked(otherUser, me);

        Map<String, Boolean> result = new HashMap<>();
        result.put("blockedByMe", blockedByMe);
        result.put("blockedEitherWay", blockedEitherWay);

        return ResponseEntity.ok(result);
    }

    // =========================================================
    // UNBLOCK USER
    // =========================================================

    @DeleteMapping("/{userId}")
    public ResponseEntity<String> unblockUser(

            @PathVariable Long userId,

            Authentication authentication) {

        User me =
                currentUser(authentication);


        // Verify that the target user exists.
        userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"));


        /*
         * Directly delete this specific block.
         *
         * OLD:
         *
         * getBlockedUsers()
         *      ↓
         * load ALL blocks
         *      ↓
         * filter in Java
         *
         * NEW:
         *
         * DELETE directly using blocker_id
         * and blocked_id.
         */
        int deleted =
                blockedUserService
                        .unblockUser(
                                me.getId(),
                                userId
                        );


        if (deleted == 0) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "User is not blocked"
                    );
        }


        return ResponseEntity.ok(
                "User unblocked successfully"
        );
    }
}