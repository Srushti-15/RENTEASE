package com.example.Backend.dto;

import com.example.Backend.model.Role;

public record RegisterRequest(
        String name,
        String email,
        String password,
        String confirmPassword,
        Role role,
        String phone,
        String adminDepartment,
        String companyName,
        String occupation,
        String city
) {}
