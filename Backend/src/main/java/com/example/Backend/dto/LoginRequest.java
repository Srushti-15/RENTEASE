package com.example.Backend.dto;

public record LoginRequest(
        String email,
        String password
) {}
