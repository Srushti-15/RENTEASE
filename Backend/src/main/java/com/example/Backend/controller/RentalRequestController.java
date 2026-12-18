package com.example.Backend.controller;

import com.example.Backend.dto.CreateRentalRequestDto;
import com.example.Backend.dto.RentalRequestResponse;
import com.example.Backend.dto.UpdateRentalRequestStatusDto;
import com.example.Backend.model.User;
import com.example.Backend.service.RentalRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rental-requests")
@RequiredArgsConstructor
public class RentalRequestController {

    private final RentalRequestService rentalRequestService;

    @PostMapping
    public ResponseEntity<RentalRequestResponse> createRequest(
            @RequestBody CreateRentalRequestDto dto,
            @AuthenticationPrincipal User tenant
    ) {
        if (tenant == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(rentalRequestService.createRequest(dto, tenant));
    }

    @GetMapping("/tenant")
    public ResponseEntity<List<RentalRequestResponse>> getTenantRequests(
            @AuthenticationPrincipal User tenant
    ) {
        if (tenant == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(rentalRequestService.getTenantRequests(tenant));
    }

    @GetMapping("/owner")
    public ResponseEntity<List<RentalRequestResponse>> getOwnerRequests(
            @AuthenticationPrincipal User owner
    ) {
        if (owner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(rentalRequestService.getOwnerRequests(owner));
    }

    @PatchMapping("/{requestId}/status")
    public ResponseEntity<RentalRequestResponse> updateStatus(
            @PathVariable Long requestId,
            @RequestBody UpdateRentalRequestStatusDto dto,
            @AuthenticationPrincipal User owner
    ) {
        if (owner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(
                rentalRequestService.updateStatus(requestId, dto != null ? dto.status() : null, owner)
        );
    }
}
