package com.example.Backend.dto;

import com.example.Backend.model.Property;
import com.example.Backend.model.RentalRequest;
import com.example.Backend.model.RentalRequestStatus;

import java.time.Instant;

public record RentalRequestResponse(
        Long id,
        Long propertyId,
        String propertyTitle,
        String propertyType,
        String propertyLocation,
        String propertyCity,
        Double rentAmount,
        Long ownerId,
        String ownerName,
        String ownerEmail,
        Long tenantId,
        String tenantName,
        String tenantEmail,
        String tenantPhone,
        String moveInDate,
        String message,
        RentalRequestStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    public static RentalRequestResponse from(RentalRequest req) {
        Property prop = req.getProperty();
        return new RentalRequestResponse(
                req.getId(),
                prop.getId(),
                prop.getTitle(),
                prop.getPropertyType(),
                prop.getLocation(),
                prop.getCity(),
                prop.getRentAmount(),
                req.getOwnerId(),
                prop.getOwnerName(),
                prop.getOwnerEmail(),
                req.getTenantId(),
                req.getTenantName(),
                req.getTenantEmail(),
                req.getTenantPhone(),
                req.getMoveInDate(),
                req.getMessage(),
                req.getStatus(),
                req.getCreatedAt(),
                req.getUpdatedAt()
        );
    }
}
