package com.example.Backend.dto;

import com.example.Backend.model.Property;
import com.example.Backend.model.PropertyImage;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;

public record PropertyResponse(
        Long id,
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
        List<String> images,
        Long ownerId,
        String ownerName,
        String ownerEmail,
        String ownerPhone,
        String availabilityStatus,
        Instant createdAt
) {
    public static PropertyResponse from(Property property) {
        List<String> facilityList = property.getFacilities() == null || property.getFacilities().isBlank()
                ? List.of()
                : Arrays.stream(property.getFacilities().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();

        List<String> imageList = property.getImages() == null
                ? List.of()
                : property.getImages().stream()
                        .map(PropertyImage::getImageData)
                        .toList();

        String availability = "NOT_AVAILABLE".equalsIgnoreCase(property.getApprovalStatus())
                ? "Not Available"
                : "Available";

        return new PropertyResponse(
                property.getId(),
                property.getTitle(),
                property.getPropertyType(),
                property.getLocation(),
                property.getCity(),
                property.getRentAmount(),
                property.getSecurityDeposit(),
                property.getBedrooms(),
                property.getBathrooms(),
                property.getAreaSqft(),
                property.getFurnishing(),
                facilityList,
                property.getDescription(),
                imageList,
                property.getOwnerId(),
                property.getOwnerName(),
                property.getOwnerEmail(),
                property.getOwnerPhone(),
                availability,
                property.getCreatedAt()
        );
    }
}
