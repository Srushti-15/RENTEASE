package com.example.Backend.dto;

public record UpdateProfileRequest(
        String name,
        String phone,
        String alternatePhone,
        String address,
        String city,
        String state,
        String pincode,
        String companyName,
        String occupation,
        String bio
) {}
