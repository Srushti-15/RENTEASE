package com.example.Backend.dto;

public record CreateRentalRequestDto(
        Long propertyId,
        String moveInDate,
        String message
) {}
