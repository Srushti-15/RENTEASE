package com.example.Backend.repository;

import com.example.Backend.model.RentalRequest;
import com.example.Backend.model.RentalRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RentalRequestRepository extends JpaRepository<RentalRequest, Long> {
    List<RentalRequest> findAllByTenantIdOrderByCreatedAtDesc(Long tenantId);
    List<RentalRequest> findAllByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    Optional<RentalRequest> findByTenantIdAndPropertyIdAndStatus(
            Long tenantId,
            Long propertyId,
            RentalRequestStatus status
    );
    void deleteAllByPropertyId(Long propertyId);
}
