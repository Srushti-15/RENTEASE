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
@Table(name = "RENTEASE_COMPLAINTS")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Complaint {

    @Id
    @SequenceGenerator(name = "rentease_comp_seq", sequenceName = "RENTEASE_COMP_SEQ", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "rentease_comp_seq")
    private Long id;

    @Column(name = "REPORTER_NAME", nullable = false, length = 120)
    private String reporterName;

    @Column(name = "REPORTER_EMAIL", nullable = false, length = 160)
    private String reporterEmail;

    @Column(name = "REPORTER_ROLE", nullable = false, length = 30)
    private String reporterRole;

    @Column(name = "SUBJECT", nullable = false, length = 200)
    private String subject;

    @Column(name = "DESCRIPTION", nullable = false, length = 1500)
    private String description;

    @Column(name = "COMPLAINT_STATUS", nullable = false, length = 20)
    private String status;

    @Column(name = "ADMIN_NOTE", length = 1000)
    private String adminNote;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }
}
