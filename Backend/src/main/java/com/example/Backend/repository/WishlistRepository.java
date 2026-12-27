package com.example.Backend.repository;

import com.example.Backend.model.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findAllByTenantIdOrderByCreatedAtDesc(Long tenantId);
    Optional<WishlistItem> findByTenantIdAndPropertyId(Long tenantId, Long propertyId);
    void deleteAllByPropertyId(Long propertyId);
}
