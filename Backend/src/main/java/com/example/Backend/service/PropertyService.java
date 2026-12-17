package com.example.Backend.service;

import com.example.Backend.dto.CreatePropertyRequest;
import com.example.Backend.dto.PropertyResponse;
import com.example.Backend.model.Property;
import com.example.Backend.model.PropertyImage;
import com.example.Backend.model.User;
import com.example.Backend.repository.PropertyRepository;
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

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
