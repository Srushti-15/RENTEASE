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
@Table(name = "RENTEASE_REVIEWS")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {

    @Id
    @SequenceGenerator(name = "rentease_rev_seq", sequenceName = "RENTEASE_REV_SEQ", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "rentease_rev_seq")
    private Long id;

    @Column(name = "PROPERTY_TITLE", nullable = false, length = 180)
    private String propertyTitle;

    @Column(name = "REVIEWER_NAME", nullable = false, length = 120)
    private String reviewerName;

    @Column(name = "REVIEWER_ROLE", length = 30)
    private String reviewerRole;

    @Column(name = "RATING", nullable = false)
    private Integer rating;

    @Column(name = "COMMENT_TEXT", nullable = false, length = 1000)
    private String comment;

    @Column(name = "REVIEW_STATUS", nullable = false, length = 20)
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
