package com.example.Backend.controller;

import com.example.Backend.dto.UserResponse;
import com.example.Backend.model.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/panels")
public class PanelController {

    @GetMapping("/admin")
    public ResponseEntity<Map<String, Object>> adminPanel(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of(
                "panel", "Admin Panel",
                "message", "Authenticated with JWT for Admin access.",
                "user", UserResponse.from(user)
        ));
    }

    @GetMapping("/owner")
    public ResponseEntity<Map<String, Object>> ownerPanel(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of(
                "panel", "Owner Panel",
                "message", "Authenticated with JWT for Owner access.",
                "user", UserResponse.from(user)
        ));
    }

    @GetMapping("/tenant")
    public ResponseEntity<Map<String, Object>> tenantPanel(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of(
                "panel", "Tenant Panel",
                "message", "Authenticated with JWT for Tenant access.",
                "user", UserResponse.from(user)
        ));
    }

    @GetMapping("/public")
    public ResponseEntity<Map<String, Object>> publicPanel(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of(
                "panel", "Public Panel",
                "message", "Authenticated with JWT for Public access.",
                "user", UserResponse.from(user)
        ));
    }
}
