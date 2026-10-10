
package com.dudemaker.controller;

import com.dudemaker.dto.UserSettingsRequest;
import com.dudemaker.entity.User;
import com.dudemaker.entity.UserSettings;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.repository.UserSettingsRepository;
import com.dudemaker.service.PresenceService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/settings")
public class UserSettingsController {

    private final UserSettingsRepository repository;
    private final UserRepository userRepository;
    private final PresenceService presenceService;

    public UserSettingsController(
            UserSettingsRepository repository,
            UserRepository userRepository,
            PresenceService presenceService) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.presenceService = presenceService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserSettings> getSettings(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }

        String email = principal.getName();

        UserSettings settings = repository.findByUserEmail(email)
                .orElseGet(() -> {
                    UserSettings defaults = new UserSettings();
                    defaults.setUserEmail(email);
                    return repository.save(defaults);
                });

        return ResponseEntity.ok(settings);
    }

    @PutMapping("/me")
    public ResponseEntity<UserSettings> updateSettings(
            @RequestBody UserSettingsRequest request,
            Principal principal) {

        if (principal == null) {
            return ResponseEntity.status(401).build();
        }

        String email = principal.getName();

        UserSettings settings = repository.findByUserEmail(email)
                .orElseGet(() -> {
                    UserSettings defaults = new UserSettings();
                    defaults.setUserEmail(email);
                    return repository.save(defaults);
                });

        boolean onlineStatusChanged =
                settings.isOnline() != request.online();

        settings.setVisibility(request.visibility());
        settings.setLocation(request.location());
        settings.setDiscovery(request.discovery());
        settings.setOnline(request.online());
        settings.setMsgs(request.msgs());
        settings.setConns(request.conns());
        settings.setNearby(request.nearby());
        settings.setSound(request.sound());

        UserSettings saved = repository.save(settings);

        if (onlineStatusChanged) {
            userRepository.findByEmail(email).ifPresent(user -> {
                presenceService.broadcastCurrentStatus(user.getId());
            });
        }

        return ResponseEntity.ok(saved);
    }
}
