package com.example.Backend.service;

import com.example.Backend.dto.PropertyResponse;
import com.example.Backend.model.Property;
import com.example.Backend.model.User;
import com.example.Backend.model.WishlistItem;
import com.example.Backend.repository.PropertyRepository;
import com.example.Backend.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final PropertyRepository propertyRepository;

    @Transactional(readOnly = true)
    public List<PropertyResponse> getWishlistForTenant(User tenant) {
        return wishlistRepository.findAllByTenantIdOrderByCreatedAtDesc(tenant.getId())
                .stream()
                .map(WishlistItem::getProperty)
                .map(PropertyResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Long> getWishlistPropertyIds(User tenant) {
        return wishlistRepository.findAllByTenantIdOrderByCreatedAtDesc(tenant.getId())
                .stream()
                .map(item -> item.getProperty().getId())
                .toList();
    }

    @Transactional
    public void addToWishlist(Long propertyId, User tenant) {
        if (wishlistRepository.findByTenantIdAndPropertyId(tenant.getId(), propertyId).isPresent()) {
            return;
        }

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found."));

        WishlistItem item = WishlistItem.builder()
                .tenantId(tenant.getId())
                .property(property)
                .build();
        wishlistRepository.save(item);
    }

    @Transactional
    public void removeFromWishlist(Long propertyId, User tenant) {
        wishlistRepository.findByTenantIdAndPropertyId(tenant.getId(), propertyId)
                .ifPresent(wishlistRepository::delete);
    }
}
