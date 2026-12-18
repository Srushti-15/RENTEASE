package com.example.Backend.service;

import com.example.Backend.dto.CreateRentalRequestDto;
import com.example.Backend.dto.RentalRequestResponse;
import com.example.Backend.model.Property;
import com.example.Backend.model.RentalRequest;
import com.example.Backend.model.RentalRequestStatus;
import com.example.Backend.model.User;
import com.example.Backend.repository.PropertyRepository;
import com.example.Backend.repository.RentalRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RentalRequestService {

    private final RentalRequestRepository rentalRequestRepository;
    private final PropertyRepository propertyRepository;

    @Transactional
    public RentalRequestResponse createRequest(CreateRentalRequestDto dto, User tenant) {
        if (dto == null || dto.propertyId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select a property.");
        }

        Property property = propertyRepository.findById(dto.propertyId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found."));

        if (rentalRequestRepository
                .findByTenantIdAndPropertyIdAndStatus(tenant.getId(), property.getId(), RentalRequestStatus.PENDING)
                .isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You already have a pending rental request for this property."
            );
        }

        if (rentalRequestRepository
                .findByTenantIdAndPropertyIdAndStatus(tenant.getId(), property.getId(), RentalRequestStatus.ACCEPTED)
                .isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Your rental request for this property has already been accepted."
            );
        }

        String moveInDate = trimOrNull(dto.moveInDate());
        if (moveInDate == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select your preferred move-in date.");
        }

        RentalRequest request = RentalRequest.builder()
                .property(property)
                .ownerId(property.getOwnerId())
                .tenantId(tenant.getId())
                .tenantName(tenant.getName())
                .tenantEmail(tenant.getEmail())
                .tenantPhone(tenant.getPhone())
                .moveInDate(moveInDate)
                .message(trimOrNull(dto.message()))
                .status(RentalRequestStatus.PENDING)
                .build();

        return RentalRequestResponse.from(rentalRequestRepository.save(request));
    }

    @Transactional(readOnly = true)
    public List<RentalRequestResponse> getTenantRequests(User tenant) {
        return rentalRequestRepository.findAllByTenantIdOrderByCreatedAtDesc(tenant.getId())
                .stream()
                .map(RentalRequestResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RentalRequestResponse> getOwnerRequests(User owner) {
        return rentalRequestRepository.findAllByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(RentalRequestResponse::from)
                .toList();
    }

    @Transactional
    public RentalRequestResponse updateStatus(Long requestId, RentalRequestStatus status, User owner) {
        if (status == null || (status != RentalRequestStatus.ACCEPTED && status != RentalRequestStatus.REJECTED)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be ACCEPTED or REJECTED.");
        }

        RentalRequest request = rentalRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rental request not found."));

        if (!request.getOwnerId().equals(owner.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only respond to rental requests for your own properties."
            );
        }

        request.setStatus(status);
        return RentalRequestResponse.from(rentalRequestRepository.save(request));
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
