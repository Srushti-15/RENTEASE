package com.example.Backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "RENTEASE_USERS")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @SequenceGenerator(
            name = "rentease_user_seq",
            sequenceName = "RENTEASE_USER_SEQ",
            allocationSize = 1
    )
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "rentease_user_seq")
    private Long id;

    @Column(name = "FULL_NAME", nullable = false, length = 120)
    private String name;

    @Column(name = "EMAIL", nullable = false, unique = true, length = 160)
    private String email;

    @Column(name = "PASSWORD_HASH", nullable = false, length = 255)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "USER_ROLE", nullable = false, length = 20)
    private Role role;

    @Column(name = "PHONE", length = 30)
    private String phone;

    @Column(name = "ADMIN_DEPARTMENT", length = 120)
    private String adminDepartment;

    @Column(name = "COMPANY_NAME", length = 150)
    private String companyName;

    @Column(name = "OCCUPATION", length = 120)
    private String occupation;

    @Column(name = "CITY", length = 100)
    private String city;

    @Column(name = "ADDRESS", length = 250)
    private String address;

    @Column(name = "STATE_NAME", length = 100)
    private String state;

    @Column(name = "PINCODE", length = 20)
    private String pincode;

    @Column(name = "ALTERNATE_PHONE", length = 30)
    private String alternatePhone;

    @Column(name = "BIO", length = 500)
    private String bio;

    @Column(name = "PROFILE_COMPLETED")
    private Boolean profileCompleted;

    @Column(name = "VERIFICATION_STATUS", length = 20)
    private String verificationStatus;

    @Column(name = "ACCOUNT_STATUS", length = 20)
    private String accountStatus;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }
}
