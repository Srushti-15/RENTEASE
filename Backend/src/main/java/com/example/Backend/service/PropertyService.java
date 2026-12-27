package com.example.Backend.service;

import com.example.Backend.dto.CreatePropertyRequest;
import com.example.Backend.dto.PropertyResponse;
import com.example.Backend.model.Property;
import com.example.Backend.model.PropertyImage;
import com.example.Backend.model.User;
import com.example.Backend.repository.PropertyRepository;
import com.example.Backend.repository.RentalRequestRepository;
import com.example.Backend.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final WishlistRepository wishlistRepository;
    private final RentalRequestRepository rentalRequestRepository;

    @Transactional
    public PropertyResponse createProperty(CreatePropertyRequest request, User owner) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Property details are required.");
        }

        String title = trimOrNull(request.title());
        String propertyType = trimOrNull(request.propertyType());
        String location = trimOrNull(request.location());
        String city = trimOrNull(request.city());
        String description = trimOrNull(request.description());

        if (title == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a property title.");
        }
        if (propertyType == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select a property type.");
        }
        if (location == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter the property location.");
        }
        if (city == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter the city.");
        }
        if (request.rentAmount() == null || request.rentAmount() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a valid monthly rent amount.");
        }
        if (request.bedrooms() == null || request.bedrooms() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter the number of bedrooms.");
        }
        if (request.bathrooms() == null || request.bathrooms() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter the number of bathrooms.");
        }
        if (description == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a property description.");
        }
        if (request.images() == null || request.images().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please upload at least one property image.");
        }

        String facilitiesJoined = request.facilities() == null
                ? ""
                : String.join(", ", request.facilities().stream()
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList());

        Property property = Property.builder()
                .title(title)
                .propertyType(propertyType)
                .location(location)
                .city(city)
                .rentAmount(request.rentAmount())
                .securityDeposit(request.securityDeposit())
                .bedrooms(request.bedrooms())
                .bathrooms(request.bathrooms())
                .areaSqft(request.areaSqft())
                .furnishing(trimOrNull(request.furnishing()))
                .facilities(facilitiesJoined)
                .description(description)
                .ownerId(owner.getId())
                .ownerName(owner.getName())
                .ownerEmail(owner.getEmail())
                .ownerPhone(owner.getPhone())
                .build();

        List<PropertyImage> imageEntities = request.images().stream()
                .filter(img -> img != null && !img.isBlank())
                .map(img -> PropertyImage.builder()
                        .imageData(img)
                        .property(property)
                        .build())
                .toList();

        if (imageEntities.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please upload at least one valid property image.");
        }

        property.getImages().addAll(imageEntities);
        Property saved = propertyRepository.save(property);
        return PropertyResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> getAllProperties() {
        return propertyRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(PropertyResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> getOwnerProperties(User owner) {
        return propertyRepository.findAllByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(PropertyResponse::from)
                .toList();
    }

    @Transactional
    public PropertyResponse updateOwnerProperty(Long propertyId, CreatePropertyRequest request, User owner) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found."));

        if (!property.getOwnerId().equals(owner.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only edit your own properties.");
        }
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Property details are required.");
        }

        String title = trimOrNull(request.title());
        String propertyType = trimOrNull(request.propertyType());
        String location = trimOrNull(request.location());
        String city = trimOrNull(request.city());
        String description = trimOrNull(request.description());

        if (title == null || propertyType == null || location == null || city == null || description == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please fill in all required property fields.");
        }
        if (request.rentAmount() == null || request.rentAmount() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a valid monthly rent amount.");
        }
        if (request.bedrooms() == null || request.bedrooms() < 0 || request.bathrooms() == null || request.bathrooms() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter valid bedroom and bathroom counts.");
        }
        if (request.images() == null || request.images().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please keep at least one property image.");
        }

        String facilitiesJoined = request.facilities() == null
                ? ""
                : String.join(", ", request.facilities().stream()
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList());

        property.setTitle(title);
        property.setPropertyType(propertyType);
        property.setLocation(location);
        property.setCity(city);
        property.setRentAmount(request.rentAmount());
        property.setSecurityDeposit(request.securityDeposit());
        property.setBedrooms(request.bedrooms());
        property.setBathrooms(request.bathrooms());
        property.setAreaSqft(request.areaSqft());
        property.setFurnishing(trimOrNull(request.furnishing()));
        property.setFacilities(facilitiesJoined);
        property.setDescription(description);

        property.getImages().clear();
        List<PropertyImage> updatedImages = request.images().stream()
                .filter(img -> img != null && !img.isBlank())
                .map(img -> PropertyImage.builder()
                        .imageData(img)
                        .property(property)
                        .build())
                .toList();
        property.getImages().addAll(updatedImages);

        return PropertyResponse.from(propertyRepository.save(property));
    }

    @Transactional
    public PropertyResponse updatePropertyAvailability(Long propertyId, boolean available, User owner) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found."));

        if (!property.getOwnerId().equals(owner.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only update your own properties.");
        }

        property.setApprovalStatus(available ? "AVAILABLE" : "NOT_AVAILABLE");
        return PropertyResponse.from(propertyRepository.save(property));
    }

    @Transactional
    public void deleteOwnerProperty(Long propertyId, User owner) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found."));

        if (!property.getOwnerId().equals(owner.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own properties.");
        }

        wishlistRepository.deleteAllByPropertyId(propertyId);
        rentalRequestRepository.deleteAllByPropertyId(propertyId);
        propertyRepository.delete(property);
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
