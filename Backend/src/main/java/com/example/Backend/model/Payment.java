package com.example.Backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "RENTEASE_PAYMENTS")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {

    @Id
    @SequenceGenerator(name = "rentease_pay_seq", sequenceName = "RENTEASE_PAY_SEQ", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "rentease_pay_seq")
    private Long id;

    @Column(name = "BOOKING_ID")
    private Long bookingId;

    @Column(name = "PROPERTY_TITLE", nullable = false, length = 180)
    private String propertyTitle;

    @Column(name = "TENANT_NAME", nullable = false, length = 120)
    private String tenantName;

    @Column(name = "OWNER_NAME", nullable = false, length = 120)
    private String ownerName;

    @Column(name = "AMOUNT", nullable = false)
    private Double amount;

    @Column(name = "COMMISSION_AMOUNT", nullable = false)
    private Double commissionAmount;

    @Column(name = "PAYMENT_METHOD", length = 60)
    private String paymentMethod;

    @Column(name = "TRANSACTION_REF", length = 100)
    private String transactionRef;

    @Column(name = "PAYMENT_STATUS", nullable = false, length = 20)
    private String status;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }
}
