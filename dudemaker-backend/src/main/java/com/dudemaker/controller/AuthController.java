package com.dudemaker.controller;

import com.dudemaker.dto.AuthResponse;
import com.dudemaker.dto.GoogleAuthRequest;
import com.dudemaker.dto.LoginRequest;
import com.dudemaker.dto.RegisterRequest;
import com.dudemaker.service.AuthService;
import com.dudemaker.service.GoogleAuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final GoogleAuthService googleAuthService;

    public AuthController(
            AuthService authService,
            GoogleAuthService googleAuthService) {

        this.authService = authService;
        this.googleAuthService = googleAuthService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> googleLogin(
            @RequestBody GoogleAuthRequest request) {

        AuthResponse response = googleAuthService.login(request);
        return ResponseEntity.ok(response);
    }
}
