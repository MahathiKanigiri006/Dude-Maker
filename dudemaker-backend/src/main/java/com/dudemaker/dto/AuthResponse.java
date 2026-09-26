package com.dudemaker.dto;

public class AuthResponse {

    private String token;
    private Long userId;
    private String email;
    private String message;

    public AuthResponse() {
    }

    public AuthResponse(String token, Long userId, String email, String message) {
        this.token = token;
        this.userId = userId;
        this.email = email;
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}