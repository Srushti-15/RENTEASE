package com.example.Backend.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "RENTEASE_PROPERTIES")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Property {

    @Id
    @SequenceGenerator(
            name = "rentease_prop_seq",
            sequenceName = "RENTEASE_PROP_SEQ",
            allocationSize = 1
    )
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "rentease_prop_seq")
    private Long id;

    @Column(name = "TITLE", nullable = false, length = 180)
    private String title;

    @Column(name = "PROPERTY_TYPE", nullable = false, length = 80)
    private String propertyType;

    @Column(name = "LOCATION", nullable = false, length = 250)
    private String location;

    @Column(name = "CITY", nullable = false, length = 100)
    private String city;

    @Column(name = "RENT_AMOUNT", nullable = false)
    private Double rentAmount;

    @Column(name = "SECURITY_DEPOSIT")
    private Double securityDeposit;

    @Column(name = "BEDROOMS", nullable = false)
    private Integer bedrooms;

    @Column(name = "BATHROOMS", nullable = false)
    private Integer bathrooms;

    @Column(name = "AREA_SQFT")
    private Integer areaSqft;

    @Column(name = "FURNISHING", length = 60)
    private String furnishing;

    @Column(name = "FACILITIES", length = 1000)
    private String facilities;

    @Column(name = "DESCRIPTION", nullable = false, length = 2000)
    private String description;

    @Column(name = "OWNER_ID", nullable = false)
    private Long ownerId;

    @Column(name = "OWNER_NAME", nullable = false, length = 120)
    private String ownerName;

    @Column(name = "OWNER_EMAIL", nullable = false, length = 160)
    private String ownerEmail;

    @Column(name = "OWNER_PHONE", length = 30)
    private String ownerPhone;

    @Column(name = "APPROVAL_STATUS", length = 20)
    private String approvalStatus;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<PropertyImage> images = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }
}
