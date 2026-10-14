
package com.dudemaker.controller;

import com.dudemaker.entity.LoginActivity;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.service.LoginActivityService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/login-activity")
public class LoginActivityController {

    private final LoginActivityService activityService;
    private final UserRepository userRepository;

    public LoginActivityController(
            LoginActivityService activityService,
            UserRepository userRepository) {
        this.activityService = activityService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<LoginActivity> getMyLoginActivity(
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in again."
            );
        }

        Long userId = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User account not found."
                ))
                .getId();

        return activityService.getRecentLogins(userId);
    }
}
