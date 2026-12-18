package com.example.Backend.dto;

import com.example.Backend.model.RentalRequestStatus;

public record UpdateRentalRequestStatusDto(
        RentalRequestStatus status
) {}
