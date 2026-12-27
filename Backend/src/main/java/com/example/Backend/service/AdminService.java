package com.example.Backend.service;

import com.example.Backend.dto.PropertyResponse;
import com.example.Backend.dto.RentalRequestResponse;
import com.example.Backend.dto.UserResponse;
import com.example.Backend.model.AppNotification;
import com.example.Backend.model.Complaint;
import com.example.Backend.model.Payment;
import com.example.Backend.model.PlatformSettings;
import com.example.Backend.model.Property;
import com.example.Backend.model.RentalRequest;
import com.example.Backend.model.RentalRequestStatus;
import com.example.Backend.model.Review;
import com.example.Backend.model.Role;
import com.example.Backend.model.User;
import com.example.Backend.repository.AppNotificationRepository;
import com.example.Backend.repository.ComplaintRepository;
import com.example.Backend.repository.PaymentRepository;
import com.example.Backend.repository.PlatformSettingsRepository;
import com.example.Backend.repository.PropertyRepository;
import com.example.Backend.repository.RentalRequestRepository;
import com.example.Backend.repository.ReviewRepository;
import com.example.Backend.repository.UserRepository;
import com.example.Backend.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final RentalRequestRepository rentalRequestRepository;
    private final WishlistRepository wishlistRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final ComplaintRepository complaintRepository;
    private final AppNotificationRepository notificationRepository;
    private final PlatformSettingsRepository settingsRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardSummary() {
        List<User> allUsers = userRepository.findAll();
        List<Property> allProperties = propertyRepository.findAllByOrderByCreatedAtDesc();
        List<RentalRequest> allBookings = rentalRequestRepository.findAll();
        List<Payment> allPayments = paymentRepository.findAllByOrderByCreatedAtDesc();
        List<Complaint> allComplaints = complaintRepository.findAllByOrderByCreatedAtDesc();

        long totalUsers = allUsers.size();
        long totalOwners = allUsers.stream().filter(u -> u.getRole() == Role.Owner).count();
        long totalTenants = allUsers.stream().filter(u -> u.getRole() == Role.Tenant).count();
        long totalPublic = allUsers.stream().filter(u -> u.getRole() == Role.Public).count();
        long pendingOwnerVerifications = allUsers.stream()
                .filter(u -> u.getRole() == Role.Owner && !"APPROVED".equalsIgnoreCase(u.getVerificationStatus()) && !"REJECTED".equalsIgnoreCase(u.getVerificationStatus()))
                .count();

        long totalProperties = allProperties.size();
        long totalBookings = allBookings.size();
        long activeBookings = allBookings.stream().filter(b -> b.getStatus() == RentalRequestStatus.ACCEPTED).count();
        long pendingBookings = allBookings.stream().filter(b -> b.getStatus() == RentalRequestStatus.PENDING).count();
        long completedBookings = allBookings.stream().filter(b -> b.getStatus() == RentalRequestStatus.REJECTED).count();

        double totalRevenue = allPayments.stream()
                .filter(p -> "PAID".equalsIgnoreCase(p.getStatus()))
                .mapToDouble(Payment::getAmount)
                .sum();
        double totalCommission = allPayments.stream()
                .filter(p -> "PAID".equalsIgnoreCase(p.getStatus()))
                .mapToDouble(Payment::getCommissionAmount)
                .sum();
        long pendingPayments = allPayments.stream()
                .filter(p -> "PENDING".equalsIgnoreCase(p.getStatus()))
                .count();
        long totalComplaints = allComplaints.size();

        List<RentalRequestResponse> recentBookings = allBookings.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5)
                .map(RentalRequestResponse::from)
                .toList();

        List<Map<String, String>> recentActivity = new ArrayList<>();
        allProperties.stream().limit(3).forEach(p -> recentActivity.add(Map.of(
                "type", "Property Listed",
                "detail", p.getTitle() + " in " + p.getCity() + " by " + p.getOwnerName(),
                "time", p.getCreatedAt().toString()
        )));
        allBookings.stream()
                .sorted((a, b) -> b.getUpdatedAt().compareTo(a.getUpdatedAt()))
                .limit(3)
                .forEach(b -> recentActivity.add(Map.of(
                        "type", "Booking " + b.getStatus().name(),
                        "detail", b.getTenantName() + " requested " + b.getProperty().getTitle(),
                        "time", b.getUpdatedAt().toString()
                )));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalUsers", totalUsers);
        result.put("totalOwners", totalOwners);
        result.put("totalTenants", totalTenants);
        result.put("totalPublic", totalPublic);
        result.put("totalProperties", totalProperties);
        result.put("pendingOwnerVerifications", pendingOwnerVerifications);
        result.put("totalBookings", totalBookings);
        result.put("activeBookings", activeBookings);
        result.put("pendingBookings", pendingBookings);
        result.put("completedBookings", completedBookings);
        result.put("totalRevenue", totalRevenue);
        result.put("totalCommission", totalCommission);
        result.put("pendingPayments", pendingPayments);
        result.put("totalComplaints", totalComplaints);
        result.put("recentBookings", recentBookings);
        result.put("recentActivity", recentActivity);
        return result;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllUsers() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() != Role.Admin)
                .map(this::toAdminUserMap)
                .toList();
    }

    @Transactional
    public Map<String, Object> updateUserAccountStatus(Long userId, String status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
        if (user.getRole() == Role.Admin) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot modify admin account status.");
        }
        user.setAccountStatus(status);
        return toAdminUserMap(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
        if (user.getRole() == Role.Admin) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot delete admin account.");
        }
        userRepository.delete(user);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllOwners() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.Owner)
                .map(this::toAdminUserMap)
                .toList();
    }

    @Transactional
    public Map<String, Object> updateOwnerVerification(Long ownerId, String status) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Owner not found."));
        if (owner.getRole() != Role.Owner) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is not an Owner.");
        }
        owner.setVerificationStatus(status);
        return toAdminUserMap(userRepository.save(owner));
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllProperties() {
        return propertyRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(p -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("property", PropertyResponse.from(p));
                    map.put("approvalStatus", p.getApprovalStatus() != null ? p.getApprovalStatus() : "APPROVED");
                    return map;
                })
                .toList();
    }

    @Transactional
    public Map<String, Object> updatePropertyApproval(Long propertyId, String status) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found."));
        property.setApprovalStatus(status);
        Property saved = propertyRepository.save(property);
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("property", PropertyResponse.from(saved));
        map.put("approvalStatus", saved.getApprovalStatus());
        return map;
    }

    @Transactional
    public void deleteProperty(Long propertyId) {
        if (propertyRepository.findById(propertyId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found.");
        }
        wishlistRepository.deleteAllByPropertyId(propertyId);
        rentalRequestRepository.deleteAllByPropertyId(propertyId);
        propertyRepository.deleteById(propertyId);
    }

    @Transactional(readOnly = true)
    public List<RentalRequestResponse> getAllBookings() {
        return rentalRequestRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(RentalRequestResponse::from)
                .toList();
    }

    @Transactional
    public RentalRequestResponse updateBookingStatus(Long bookingId, RentalRequestStatus status) {
        RentalRequest req = rentalRequestRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found."));
        req.setStatus(status);
        return RentalRequestResponse.from(rentalRequestRepository.save(req));
    }

    @Transactional(readOnly = true)
    public List<Payment> getAllPayments() {
        return paymentRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Payment createPayment(Map<String, Object> body) {
        String propertyTitle = String.valueOf(body.getOrDefault("propertyTitle", "")).trim();
        String tenantName = String.valueOf(body.getOrDefault("tenantName", "")).trim();
        String ownerName = String.valueOf(body.getOrDefault("ownerName", "")).trim();
        double amount = Double.parseDouble(String.valueOf(body.getOrDefault("amount", "0")));
        String method = String.valueOf(body.getOrDefault("paymentMethod", "UPI")).trim();
        String status = String.valueOf(body.getOrDefault("status", "PAID")).trim();

        if (propertyTitle.isEmpty() || tenantName.isEmpty() || ownerName.isEmpty() || amount <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid payment details are required.");
        }

        PlatformSettings settings = getSettings();
        double commissionRate = settings.getCommissionRate() != null ? settings.getCommissionRate() : 5.0;
        double commission = Math.round((amount * commissionRate / 100.0) * 100.0) / 100.0;

        Payment payment = Payment.builder()
                .propertyTitle(propertyTitle)
                .tenantName(tenantName)
                .ownerName(ownerName)
                .amount(amount)
                .commissionAmount(commission)
                .paymentMethod(method)
                .transactionRef("TXN-" + System.currentTimeMillis())
                .status(status)
                .build();
        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment updatePaymentStatus(Long paymentId, String status) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found."));
        payment.setStatus(status);
        return paymentRepository.save(payment);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getCommissionSummary() {
        PlatformSettings settings = getSettings();
        List<Payment> payments = paymentRepository.findAllByOrderByCreatedAtDesc();
        double totalVolume = payments.stream().filter(p -> "PAID".equalsIgnoreCase(p.getStatus())).mapToDouble(Payment::getAmount).sum();
        double totalEarnings = payments.stream().filter(p -> "PAID".equalsIgnoreCase(p.getStatus())).mapToDouble(Payment::getCommissionAmount).sum();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("commissionRate", settings.getCommissionRate());
        res.put("totalVolume", totalVolume);
        res.put("totalEarnings", totalEarnings);
        res.put("records", payments);
        return res;
    }

    @Transactional(readOnly = true)
    public List<Review> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Review createReview(Map<String, Object> body) {
        String propertyTitle = String.valueOf(body.getOrDefault("propertyTitle", "")).trim();
        String reviewerName = String.valueOf(body.getOrDefault("reviewerName", "")).trim();
        String reviewerRole = String.valueOf(body.getOrDefault("reviewerRole", "Tenant")).trim();
        int rating = Integer.parseInt(String.valueOf(body.getOrDefault("rating", "5")));
        String comment = String.valueOf(body.getOrDefault("comment", "")).trim();

        if (propertyTitle.isEmpty() || reviewerName.isEmpty() || comment.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Property, reviewer, and comment are required.");
        }

        return reviewRepository.save(Review.builder()
                .propertyTitle(propertyTitle)
                .reviewerName(reviewerName)
                .reviewerRole(reviewerRole)
                .rating(Math.max(1, Math.min(5, rating)))
                .comment(comment)
                .status("APPROVED")
                .build());
    }

    @Transactional
    public Review updateReviewStatus(Long reviewId, String status) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found."));
        review.setStatus(status);
        return reviewRepository.save(review);
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        reviewRepository.deleteById(reviewId);
    }

    @Transactional(readOnly = true)
    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Complaint createComplaint(Map<String, Object> body) {
        String reporterName = String.valueOf(body.getOrDefault("reporterName", "")).trim();
        String reporterEmail = String.valueOf(body.getOrDefault("reporterEmail", "")).trim();
        String reporterRole = String.valueOf(body.getOrDefault("reporterRole", "Tenant")).trim();
        String subject = String.valueOf(body.getOrDefault("subject", "")).trim();
        String description = String.valueOf(body.getOrDefault("description", "")).trim();

        if (reporterName.isEmpty() || subject.isEmpty() || description.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Reporter name, subject, and description are required.");
        }

        return complaintRepository.save(Complaint.builder()
                .reporterName(reporterName)
                .reporterEmail(reporterEmail.isEmpty() ? "N/A" : reporterEmail)
                .reporterRole(reporterRole)
                .subject(subject)
                .description(description)
                .status("OPEN")
                .build());
    }

    @Transactional
    public Complaint updateComplaint(Long id, String status, String adminNote) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Complaint not found."));
        if (status != null && !status.isBlank()) {
            complaint.setStatus(status);
        }
        if (adminNote != null) {
            complaint.setAdminNote(adminNote.trim());
        }
        return complaintRepository.save(complaint);
    }

    @Transactional(readOnly = true)
    public List<AppNotification> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public AppNotification sendNotification(Map<String, Object> body, User admin) {
        String title = String.valueOf(body.getOrDefault("title", "")).trim();
        String message = String.valueOf(body.getOrDefault("message", "")).trim();
        String targetAudience = String.valueOf(body.getOrDefault("targetAudience", "ALL")).trim();

        if (title.isEmpty() || message.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title and message are required.");
        }

        return notificationRepository.save(AppNotification.builder()
                .title(title)
                .message(message)
                .targetAudience(targetAudience)
                .sentBy(admin.getName())
                .build());
    }

    @Transactional(readOnly = true)
    public PlatformSettings getSettings() {
        return settingsRepository.findById(1L)
                .orElseGet(() -> PlatformSettings.builder()
                        .id(1L)
                        .platformName("RentEase")
                        .supportEmail("support@rentease.com")
                        .commissionRate(5.0)
                        .maintenanceMode(false)
                        .build());
    }

    @Transactional
    public Map<String, Object> updateSettingsAndProfile(Map<String, Object> body, User admin) {
        PlatformSettings settings = getSettings();
        if (body.containsKey("platformName")) {
            settings.setPlatformName(String.valueOf(body.get("platformName")).trim());
        }
        if (body.containsKey("supportEmail")) {
            settings.setSupportEmail(String.valueOf(body.get("supportEmail")).trim());
        }
        if (body.containsKey("commissionRate")) {
            settings.setCommissionRate(Double.parseDouble(String.valueOf(body.get("commissionRate"))));
        }
        if (body.containsKey("maintenanceMode")) {
            settings.setMaintenanceMode(Boolean.parseBoolean(String.valueOf(body.get("maintenanceMode"))));
        }
        PlatformSettings savedSettings = settingsRepository.save(settings);

        if (body.containsKey("adminName")) {
            String name = String.valueOf(body.get("adminName")).trim();
            if (!name.isEmpty()) admin.setName(name);
        }
        if (body.containsKey("adminPhone")) {
            admin.setPhone(String.valueOf(body.get("adminPhone")).trim());
        }
        if (body.containsKey("adminDepartment")) {
            admin.setAdminDepartment(String.valueOf(body.get("adminDepartment")).trim());
        }
        User savedAdmin = userRepository.save(admin);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("settings", savedSettings);
        res.put("admin", UserResponse.from(savedAdmin));
        return res;
    }

    private Map<String, Object> toAdminUserMap(User u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", u.getId());
        map.put("name", u.getName());
        map.put("email", u.getEmail());
        map.put("role", u.getRole().name());
        map.put("phone", u.getPhone());
        map.put("city", u.getCity());
        map.put("companyName", u.getCompanyName());
        map.put("occupation", u.getOccupation());
        map.put("address", u.getAddress());
        map.put("state", u.getState());
        map.put("pincode", u.getPincode());
        map.put("profileCompleted", Boolean.TRUE.equals(u.getProfileCompleted()));
        map.put("verificationStatus", u.getVerificationStatus() != null ? u.getVerificationStatus() : "PENDING");
        map.put("accountStatus", u.getAccountStatus() != null ? u.getAccountStatus() : "ACTIVE");
        map.put("createdAt", u.getCreatedAt());
        return map;
    }
}
