package com.example.Backend.controller;

import com.example.Backend.dto.RentalRequestResponse;
import com.example.Backend.dto.UserResponse;
import com.example.Backend.model.AppNotification;
import com.example.Backend.model.Complaint;
import com.example.Backend.model.Payment;
import com.example.Backend.model.RentalRequestStatus;
import com.example.Backend.model.Review;
import com.example.Backend.model.User;
import com.example.Backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard() {
        return ResponseEntity.ok(adminService.getDashboardSummary());
    }

    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> users() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<Map<String, Object>> updateUserStatus(
            @PathVariable Long userId,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.updateUserAccountStatus(userId, body.get("status")));
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long userId) {
        adminService.deleteUser(userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/owners")
    public ResponseEntity<List<Map<String, Object>>> owners() {
        return ResponseEntity.ok(adminService.getAllOwners());
    }

    @PatchMapping("/owners/{ownerId}/verification")
    public ResponseEntity<Map<String, Object>> updateOwnerVerification(
            @PathVariable Long ownerId,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.updateOwnerVerification(ownerId, body.get("status")));
    }

    @GetMapping("/properties")
    public ResponseEntity<List<Map<String, Object>>> properties() {
        return ResponseEntity.ok(adminService.getAllProperties());
    }

    @PatchMapping("/properties/{propertyId}/approval")
    public ResponseEntity<Map<String, Object>> updatePropertyApproval(
            @PathVariable Long propertyId,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.updatePropertyApproval(propertyId, body.get("status")));
    }

    @DeleteMapping("/properties/{propertyId}")
    public ResponseEntity<Void> deleteProperty(@PathVariable Long propertyId) {
        adminService.deleteProperty(propertyId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<RentalRequestResponse>> bookings() {
        return ResponseEntity.ok(adminService.getAllBookings());
    }

    @PatchMapping("/bookings/{bookingId}/status")
    public ResponseEntity<RentalRequestResponse> updateBookingStatus(
            @PathVariable Long bookingId,
            @RequestBody Map<String, String> body
    ) {
        RentalRequestStatus status = RentalRequestStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(adminService.updateBookingStatus(bookingId, status));
    }

    @GetMapping("/payments")
    public ResponseEntity<List<Payment>> payments() {
        return ResponseEntity.ok(adminService.getAllPayments());
    }

    @PostMapping("/payments")
    public ResponseEntity<Payment> createPayment(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createPayment(body));
    }

    @PatchMapping("/payments/{paymentId}/status")
    public ResponseEntity<Payment> updatePaymentStatus(
            @PathVariable Long paymentId,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.updatePaymentStatus(paymentId, body.get("status")));
    }

    @GetMapping("/commissions")
    public ResponseEntity<Map<String, Object>> commissions() {
        return ResponseEntity.ok(adminService.getCommissionSummary());
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<Review>> reviews() {
        return ResponseEntity.ok(adminService.getAllReviews());
    }

    @PostMapping("/reviews")
    public ResponseEntity<Review> createReview(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createReview(body));
    }

    @PatchMapping("/reviews/{reviewId}/status")
    public ResponseEntity<Review> updateReviewStatus(
            @PathVariable Long reviewId,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.updateReviewStatus(reviewId, body.get("status")));
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long reviewId) {
        adminService.deleteReview(reviewId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/complaints")
    public ResponseEntity<List<Complaint>> complaints() {
        return ResponseEntity.ok(adminService.getAllComplaints());
    }

    @PostMapping("/complaints")
    public ResponseEntity<Complaint> createComplaint(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createComplaint(body));
    }

    @PatchMapping("/complaints/{complaintId}")
    public ResponseEntity<Complaint> updateComplaint(
            @PathVariable Long complaintId,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.updateComplaint(complaintId, body.get("status"), body.get("adminNote")));
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<AppNotification>> notifications() {
        return ResponseEntity.ok(adminService.getAllNotifications());
    }

    @PostMapping("/notifications")
    public ResponseEntity<AppNotification> sendNotification(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User admin
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.sendNotification(body, admin));
    }

    @GetMapping("/settings")
    public ResponseEntity<Map<String, Object>> settings(@AuthenticationPrincipal User admin) {
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("settings", adminService.getSettings());
        res.put("admin", UserResponse.from(admin));
        return ResponseEntity.ok(res);
    }

    @PutMapping("/settings")
    public ResponseEntity<Map<String, Object>> updateSettings(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User admin
    ) {
        return ResponseEntity.ok(adminService.updateSettingsAndProfile(body, admin));
    }
}
