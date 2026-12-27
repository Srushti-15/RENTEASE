package com.example.Backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "RENTEASE_SETTINGS")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlatformSettings {

    @Id
    private Long id;

    @Column(name = "PLATFORM_NAME", nullable = false, length = 120)
    private String platformName;

    @Column(name = "SUPPORT_EMAIL", nullable = false, length = 160)
    private String supportEmail;

    @Column(name = "COMMISSION_RATE", nullable = false)
    private Double commissionRate;

    @Column(name = "MAINTENANCE_MODE", nullable = false)
    private Boolean maintenanceMode;
}
