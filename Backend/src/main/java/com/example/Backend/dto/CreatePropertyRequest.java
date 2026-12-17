package com.example.Backend.dto;

import java.util.List;

public record CreatePropertyRequest(
        String title,
        String propertyType,
        String location,
        String city,
        Double rentAmount,
        Double securityDeposit,
        Integer bedrooms,
        Integer bathrooms,
        Integer areaSqft,
        String furnishing,
        List<String> facilities,
        String description,
        List<String> images
) {}
