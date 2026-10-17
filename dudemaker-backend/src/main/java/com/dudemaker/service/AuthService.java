
package com.dudemaker.service;

import com.dudemaker.dto.AuthResponse;
import com.dudemaker.dto.GoogleLoginRequest;
import com.dudemaker.dto.LoginRequest;
import com.dudemaker.dto.RegisterRequest;
import com.dudemaker.entity.User;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.security.JwtService;
import java.security.GeneralSecurityException;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.dudemaker.service.LoginActivityService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.io.IOException;
import java.time.LocalDate;
import java.time.Period;
import java.util.Collections;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginActivityService loginActivityService;
    @Value("${google.client-id}")
    private String googleClientId;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            LoginActivityService loginActivityService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.loginActivityService = loginActivityService;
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
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Invalid email or password"
                        )
                );

        if (user.getPasswordHash() == null
                || !passwordEncoder.matches(
                        request.getPassword(),
                        user.getPasswordHash())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Account is inactive"
            );
        }

        String token = jwtService.generateToken(user.getEmail());
        recordLoginActivity(user, "EMAIL");

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                "Login successful"
        );
    }

    // GOOGLE LOGIN
    public AuthResponse googleLogin(GoogleLoginRequest request) {

        if (request == null
                || request.getCredential() == null
                || request.getCredential().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Google credential is required"
            );
        }

        GoogleIdToken.Payload payload;

        try {
            GoogleIdTokenVerifier verifier =
                    new GoogleIdTokenVerifier.Builder(
                            new NetHttpTransport(),
                            GsonFactory.getDefaultInstance()
                    )
                    .setAudience(
                            Collections.singletonList(googleClientId)
                    )
                    .build();

            GoogleIdToken idToken =
                    verifier.verify(request.getCredential());

            if (idToken == null) {
                throw new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid Google credential"
                );
            }

            payload = idToken.getPayload();

        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (GeneralSecurityException | IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Unable to verify Google credential"
            );
        }

        String email = payload.getEmail();
        String googleId = payload.getSubject();

        if (email == null || email.isBlank()
                || googleId == null || googleId.isBlank()
                || !Boolean.TRUE.equals(payload.getEmailVerified())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Google account email could not be verified"
            );
        }

        User user = userRepository.findByEmail(email).orElse(null);

        // EXISTING ACCOUNT
        if (user != null) {

            if (!"GOOGLE".equalsIgnoreCase(user.getAuthProvider())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "This email already uses password login. Please log in with your password."
                );
            }

            if (user.getProviderId() != null
                    && !user.getProviderId().equals(googleId)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Google account does not match this user"
                );
            }

            if (!Boolean.TRUE.equals(user.getActive())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Account is inactive"
                );
            }

            if (user.getProviderId() == null) {
                user.setProviderId(googleId);
                userRepository.save(user);
            }

            recordLoginActivity(user, "GOOGLE");
            return createAuthResponse(user, "Google login successful");
        }

        // NEW ACCOUNT: FIRST REQUEST REQUIRES DOB AND TERMS
        if (request.getDob() == null
                || !Boolean.TRUE.equals(request.getTermsAccepted())) {

            throw new ResponseStatusException(
                    HttpStatus.PRECONDITION_REQUIRED,
                    "Date of birth and acceptance of terms are required"
            );
        }

        LocalDate dob = request.getDob();

        if (!dob.isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Date of birth must be before today"
            );
        }

        if (Period.between(dob, LocalDate.now()).getYears() < 13) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You must be at least 13 years old"
            );
        }

        // CREATE NEW GOOGLE USER
        User newUser = new User();
        newUser.setEmail(email);
        newUser.setPasswordHash(null);
        newUser.setDob(dob);
        newUser.setTermsAccepted(true);
        newUser.setAuthProvider("GOOGLE");
        newUser.setProviderId(googleId);
        newUser.setActive(true);

        User savedUser = userRepository.save(newUser);

        recordLoginActivity(savedUser, "GOOGLE");

        return createAuthResponse(
                savedUser,
                "Google registration successful"
        );
    }

    private AuthResponse createAuthResponse(User user, String message) {

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                message
        );
    }
    private void recordLoginActivity(User user, String method) {

        HttpServletRequest request = null;

        if (RequestContextHolder.getRequestAttributes()
                instanceof ServletRequestAttributes attributes) {
            request = attributes.getRequest();
        }

        String userAgent = request != null
                ? request.getHeader("User-Agent")
                : "Unknown device";

        String ipAddress = request != null
                ? request.getRemoteAddr()
                : null;

        loginActivityService.recordLogin(
                user.getId(),
                method,
                userAgent,
                ipAddress
        );
    }
    

    // CHANGE PASSWORD
    public void changePassword(
            Authentication authentication,
            String currentPassword,
            String newPassword) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in again."
            );
        }

        if (currentPassword == null || currentPassword.isBlank()
                || newPassword == null || newPassword.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Both passwords are required."
            );
        }

        if (newPassword.length() < 8
                || newPassword.length() > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "New password must be between 8 and 72 characters."
            );
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Please log in again."
                ));

        if (!"LOCAL".equalsIgnoreCase(user.getAuthProvider())
                || user.getPasswordHash() == null
                || user.getPasswordHash().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This account does not have a local password."
            );
        }

        if (!passwordEncoder.matches(
                currentPassword, user.getPasswordHash())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is incorrect."
            );
        }

        if (passwordEncoder.matches(
                newPassword, user.getPasswordHash())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "New password must differ from your current password."
            );
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}
