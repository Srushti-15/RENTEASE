package com.example.Backend.dto;

import com.example.Backend.model.Role;
import com.example.Backend.model.User;

public record UserResponse(
        Long id,
        String name,
        String email,
        Role role,
        String phone,
        String adminDepartment,
        String companyName,
        String occupation,
        String city,
        String address,
        String state,
        String pincode,
        String alternatePhone,
        String bio,
        boolean profileCompleted
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getPhone(),
                user.getAdminDepartment(),
                user.getCompanyName(),
                user.getOccupation(),
                user.getCity(),
                user.getAddress(),
                user.getState(),
                user.getPincode(),
                user.getAlternatePhone(),
                user.getBio(),
                Boolean.TRUE.equals(user.getProfileCompleted())
        );
    }
}
