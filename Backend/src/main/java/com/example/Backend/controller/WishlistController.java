package com.example.Backend.controller;

import com.example.Backend.dto.PropertyResponse;
import com.example.Backend.model.User;
import com.example.Backend.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<List<PropertyResponse>> getWishlist(@AuthenticationPrincipal User tenant) {
        if (tenant == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(wishlistService.getWishlistForTenant(tenant));
    }

    @GetMapping("/ids")
    public ResponseEntity<List<Long>> getWishlistIds(@AuthenticationPrincipal User tenant) {
        if (tenant == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(wishlistService.getWishlistPropertyIds(tenant));
    }

    @PostMapping("/{propertyId}")
    public ResponseEntity<Void> addToWishlist(
            @PathVariable Long propertyId,
            @AuthenticationPrincipal User tenant
    ) {
        if (tenant == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        wishlistService.addToWishlist(propertyId, tenant);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @DeleteMapping("/{propertyId}")
    public ResponseEntity<Void> removeFromWishlist(
            @PathVariable Long propertyId,
            @AuthenticationPrincipal User tenant
    ) {
        if (tenant == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        wishlistService.removeFromWishlist(propertyId, tenant);
        return ResponseEntity.noContent().build();
    }
}
