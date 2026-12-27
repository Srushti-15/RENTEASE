package com.example.Backend.service;

import com.example.Backend.dto.AuthResponse;
import com.example.Backend.dto.LoginRequest;
import com.example.Backend.dto.RegisterRequest;
import com.example.Backend.dto.UpdateProfileRequest;
import com.example.Backend.dto.UserResponse;
import com.example.Backend.model.Role;
import com.example.Backend.model.User;
import com.example.Backend.repository.UserRepository;
import com.example.Backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest request) {
        if (request == null || request.role() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select a role first.");
        }

        String name = trimOrNull(request.name());
        String email = trimOrNull(request.email());
        String phone = trimOrNull(request.phone());
        String password = request.password();
        String confirmPassword = request.confirmPassword();

        if (name == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your full name.");
        }
        if (email == null || !EMAIL_PATTERN.matcher(email).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a valid email address.");
        }
        if (phone == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your phone number.");
        }
        if (password == null || password.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters long.");
        }
        if (!password.equals(confirmPassword)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords do not match.");
        }

        String normalizedEmail = email.toLowerCase();
        if (userRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists. Please login."
            );
        }

        String adminDepartment = trimOrNull(request.adminDepartment());
        String companyName = trimOrNull(request.companyName());
        String occupation = trimOrNull(request.occupation());
        String city = trimOrNull(request.city());

        validateRoleSpecificFields(request.role(), adminDepartment, companyName, occupation, city);

        User user = User.builder()
                .name(name)
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(password))
                .role(request.role())
                .phone(phone)
                .adminDepartment(request.role() == Role.Admin ? adminDepartment : null)
                .companyName(request.role() == Role.Owner ? companyName : null)
                .occupation(request.role() == Role.Tenant ? occupation : null)
                .city(request.role() != Role.Admin ? city : null)
                .profileCompleted(false)
                .build();

        User savedUser = userRepository.save(user);
        String token = jwtService.generateToken(savedUser);
        return new AuthResponse(token, UserResponse.from(savedUser));
    }

    public AuthResponse login(LoginRequest request) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required.");
        }

        String email = trimOrNull(request.email());
        String password = request.password();

        if (email == null || !EMAIL_PATTERN.matcher(email).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a valid email address.");
        }
        if (password == null || password.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your password.");
        }

        User user = userRepository.findByEmailIgnoreCase(email.toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, UserResponse.from(user));
    }

    public AuthResponse loginAdmin(LoginRequest request) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required.");
        }

        String email = trimOrNull(request.email());
        String password = request.password();

        if (email == null || !email.equalsIgnoreCase("admin@gmail.com")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid admin email or password.");
        }
        if (password == null || password.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your password.");
        }

        User admin = userRepository.findByEmailIgnoreCase("admin@gmail.com")
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid admin email or password."));

        if (admin.getRole() != Role.Admin || !passwordEncoder.matches(password, admin.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid admin email or password.");
        }

        String token = jwtService.generateToken(admin);
        return new AuthResponse(token, UserResponse.from(admin));
    }

    public UserResponse updateProfile(UpdateProfileRequest request, User currentUser) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profile details are required.");
        }

        String name = trimOrNull(request.name());
        String phone = trimOrNull(request.phone());
        String address = trimOrNull(request.address());
        String city = trimOrNull(request.city());
        String state = trimOrNull(request.state());
        String pincode = trimOrNull(request.pincode());

        if (name == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your full name.");
        }
        if (phone == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your phone number.");
        }
        if (address == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your address.");
        }
        if (city == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your city.");
        }
        if (state == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your state.");
        }
        if (pincode == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your pincode.");
        }

        currentUser.setName(name);
        currentUser.setPhone(phone);
        currentUser.setAlternatePhone(trimOrNull(request.alternatePhone()));
        currentUser.setAddress(address);
        currentUser.setCity(city);
        currentUser.setState(state);
        currentUser.setPincode(pincode);
        currentUser.setBio(trimOrNull(request.bio()));

        if (currentUser.getRole() == Role.Owner) {
            String companyName = trimOrNull(request.companyName());
            if (companyName != null) {
                currentUser.setCompanyName(companyName);
            }
        } else if (currentUser.getRole() == Role.Tenant) {
            String occupation = trimOrNull(request.occupation());
            if (occupation != null) {
                currentUser.setOccupation(occupation);
            }
        }

        currentUser.setProfileCompleted(true);
        User saved = userRepository.save(currentUser);
        return UserResponse.from(saved);
    }

    private void validateRoleSpecificFields(
            Role role,
            String adminDepartment,
            String companyName,
            String occupation,
            String city
    ) {
        switch (role) {
            case Admin -> {
                if (adminDepartment == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your Admin Department / Code.");
                }
            }
            case Owner -> {
                if (companyName == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your Property / Company Name.");
                }
                if (city == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your Property City.");
                }
            }
            case Tenant -> {
                if (occupation == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your Occupation.");
                }
                if (city == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your Preferred City.");
                }
            }
            case Public -> {
                if (city == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your City.");
                }
            }
        }
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
