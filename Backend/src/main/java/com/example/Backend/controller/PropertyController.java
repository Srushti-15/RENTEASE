package com.example.Backend.controller;

import com.example.Backend.dto.CreatePropertyRequest;
import com.example.Backend.dto.PropertyResponse;
import com.example.Backend.model.User;
import com.example.Backend.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyService propertyService;

    @PostMapping
    public ResponseEntity<PropertyResponse> createProperty(
            @RequestBody CreatePropertyRequest request,
            @AuthenticationPrincipal User owner
    ) {
        if (owner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(propertyService.createProperty(request, owner));
    }

    @GetMapping
    public ResponseEntity<List<PropertyResponse>> getAllProperties() {
        return ResponseEntity.ok(propertyService.getAllProperties());
    }

    @GetMapping("/owner")
    public ResponseEntity<List<PropertyResponse>> getOwnerProperties(@AuthenticationPrincipal User owner) {
        if (owner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(propertyService.getOwnerProperties(owner));
    }

    @PutMapping("/{propertyId}")
    public ResponseEntity<PropertyResponse> updateOwnerProperty(
            @PathVariable Long propertyId,
            @RequestBody CreatePropertyRequest request,
            @AuthenticationPrincipal User owner
    ) {
        if (owner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(propertyService.updateOwnerProperty(propertyId, request, owner));
    }

    @PatchMapping("/{propertyId}/availability")
    public ResponseEntity<PropertyResponse> updateAvailability(
            @PathVariable Long propertyId,
            @RequestBody Map<String, Boolean> body,
            @AuthenticationPrincipal User owner
    ) {
        if (owner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        boolean available = body != null && Boolean.TRUE.equals(body.get("available"));
        return ResponseEntity.ok(propertyService.updatePropertyAvailability(propertyId, available, owner));
    }

    @DeleteMapping("/{propertyId}")
    public ResponseEntity<Void> deleteOwnerProperty(
            @PathVariable Long propertyId,
            @AuthenticationPrincipal User owner
    ) {
        if (owner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        propertyService.deleteOwnerProperty(propertyId, owner);
        return ResponseEntity.noContent().build();
    }
}
