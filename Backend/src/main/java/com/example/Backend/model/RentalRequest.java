package com.example.Backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "RENTEASE_RENTAL_REQUESTS")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RentalRequest {

    @Id
    @SequenceGenerator(
            name = "rentease_rental_req_seq",
            sequenceName = "RENTEASE_RENTAL_REQ_SEQ",
            allocationSize = 1
    )
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "rentease_rental_req_seq")
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "PROPERTY_ID", nullable = false)
    private Property property;

    @Column(name = "OWNER_ID", nullable = false)
    private Long ownerId;

    @Column(name = "TENANT_ID", nullable = false)
    private Long tenantId;

    @Column(name = "TENANT_NAME", nullable = false, length = 120)
    private String tenantName;

    @Column(name = "TENANT_EMAIL", nullable = false, length = 160)
    private String tenantEmail;

    @Column(name = "TENANT_PHONE", length = 30)
    private String tenantPhone;

    @Column(name = "MOVE_IN_DATE", length = 30)
    private String moveInDate;

    @Column(name = "MESSAGE", length = 1000)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(name = "REQUEST_STATUS", nullable = false, length = 20)
    private RentalRequestStatus status;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "UPDATED_AT", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) {
            this.createdAt = now;
        }
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
