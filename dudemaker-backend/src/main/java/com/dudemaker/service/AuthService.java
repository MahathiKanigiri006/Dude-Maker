package com.dudemaker.service;

import com.dudemaker.dto.AuthResponse;
import com.dudemaker.dto.LoginRequest;
import com.dudemaker.dto.RegisterRequest;
import com.dudemaker.entity.User;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // REGISTER
    public AuthResponse register(RegisterRequest request) {

    	if (userRepository.existsByEmail(request.getEmail())) {
    	    throw new ResponseStatusException(
    	            HttpStatus.CONFLICT,
    	            "Email already registered"
    	    );
    	}

    	if (!Boolean.TRUE.equals(request.getTermsAccepted())) {
    	    throw new ResponseStatusException(
    	            HttpStatus.BAD_REQUEST,
    	            "Terms must be accepted"
    	    );
    	}

        User user = new User();

        user.setEmail(request.getEmail());
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );
        user.setDob(request.getDob());
        user.setTermsAccepted(request.getTermsAccepted());
        user.setAuthProvider("LOCAL");
        user.setActive(true);

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser.getEmail());

        return new AuthResponse(
                token,
                savedUser.getId(),
                savedUser.getEmail(),
                "Registration successful"
        );
    }

    // LOGIN
    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password")
                );

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new RuntimeException("Invalid email or password");
        }

        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new RuntimeException("Account is inactive");
        }

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                "Login successful"
        );
    }
}