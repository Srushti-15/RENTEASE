package com.example.Backend.dto;

public record AuthResponse(
        String token,
        UserResponse user
) {}
