package com.example.Backend.config;

import com.example.Backend.model.PlatformSettings;
import com.example.Backend.model.Role;
import com.example.Backend.model.User;
import com.example.Backend.repository.PlatformSettingsRepository;
import com.example.Backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PlatformSettingsRepository settingsRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        userRepository.findByEmailIgnoreCase("admin@gmail.com")
                .ifPresentOrElse(
                        existing -> {
                            existing.setRole(Role.Admin);
                            existing.setPasswordHash(passwordEncoder.encode("admin123"));
                            existing.setProfileCompleted(true);
                            existing.setAccountStatus("ACTIVE");
                            userRepository.save(existing);
                        },
                        () -> {
                            User admin = User.builder()
                                    .name("RentEase Admin")
                                    .email("admin@gmail.com")
                                    .passwordHash(passwordEncoder.encode("admin123"))
                                    .role(Role.Admin)
                                    .phone("9000000000")
                                    .adminDepartment("Platform Administration")
                                    .profileCompleted(true)
                                    .accountStatus("ACTIVE")
                                    .build();
                            userRepository.save(admin);
                        }
                );

        if (settingsRepository.findById(1L).isEmpty()) {
            settingsRepository.save(PlatformSettings.builder()
                    .id(1L)
                    .platformName("RentEase")
                    .supportEmail("support@rentease.com")
                    .commissionRate(5.0)
                    .maintenanceMode(false)
                    .build());
        }
    }
}
