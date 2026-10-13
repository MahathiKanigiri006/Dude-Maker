package com.dudemaker.service;

import com.dudemaker.dto.AuthResponse;
import com.dudemaker.dto.GoogleAuthRequest;
import com.dudemaker.entity.User;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.security.JwtService;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.Base64;
import java.util.Collections;
import java.util.Locale;
import java.util.Optional;

@Service
public class GoogleAuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${GOOGLE_CLIENT_ID:}")
    private String googleClientId;

    public GoogleAuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse login(GoogleAuthRequest request) {

        if (googleClientId == null || googleClientId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Google login is not configured on the server"
            );
        }

        if (request.getCredential() == null
                || request.getCredential().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Google credential is required"
            );
        }

        GoogleIdToken idToken;

        try {
            GoogleIdTokenVerifier verifier =
                    new GoogleIdTokenVerifier.Builder(
                            new NetHttpTransport(),
                            GsonFactory.getDefaultInstance()
                    )
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            idToken = verifier.verify(request.getCredential());

        } catch (GeneralSecurityException | IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Unable to verify Google credentials"
            );
        }

        if (idToken == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid or expired Google credentials"
            );
        }

        GoogleIdToken.Payload payload = idToken.getPayload();

        if (!Boolean.TRUE.equals(payload.get("email_verified"))) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "A verified Google email is required"
            );
        }

        String email = payload.getEmail();

        if (email == null || email.isBlank()
                || payload.getSubject() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Required Google account information is missing"
            );
        }

        email = email.trim().toLowerCase(Locale.ROOT);

        String googleSubject = payload.getSubject();

        Optional<User> existingUser = userRepository.findByEmail(email);

        User user;

        if (existingUser.isPresent()) {

            user = existingUser.get();

            if (!Boolean.TRUE.equals(user.getActive())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Your account is inactive"
                );
            }

            if (user.getProviderId() != null
                    && !user.getProviderId().equals(googleSubject)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "This email is already linked to a different Google account"
                );
            }

            /*
             * Google has verified ownership of this email.
             * Preserve the existing account and its password login.
             */
            if (user.getProviderId() == null) {
                user.setProviderId(googleSubject);
                user = userRepository.save(user);
            }

        } else {

            LocalDate dob = request.getDob();

            if (dob == null || !dob.isBefore(LocalDate.now())
                    || !Boolean.TRUE.equals(request.getTermsAccepted())) {
                throw new ResponseStatusException(
                        HttpStatus.PRECONDITION_REQUIRED,
                        "GOOGLE_PROFILE_REQUIRED"
                );
            }

            user = new User();

            user.setEmail(email);
            user.setDob(dob);
            user.setTermsAccepted(true);
            user.setAuthProvider("GOOGLE");
            user.setProviderId(googleSubject);
            user.setActive(true);

            /*
             * The existing database requires password_hash.
             * Generate a random, undisclosed password for Google-only
             * accounts rather than storing a null or reusable password.
             */
            byte[] randomBytes = new byte[32];
            new SecureRandom().nextBytes(randomBytes);

            String randomPassword = Base64.getUrlEncoder()
                    .withoutPadding()
                    .encodeToString(randomBytes);

            user.setPasswordHash(passwordEncoder.encode(randomPassword));

            user = userRepository.save(user);
        }

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                "Google login successful"
        );
    }
}
