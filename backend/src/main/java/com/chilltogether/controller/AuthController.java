package com.chilltogether.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.chilltogether.service.AuthService;
import com.chilltogether.model.User;
import com.chilltogether.config.JwtConfig;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/auth")
public class AuthController {
    
    @Autowired
    private AuthService authService;

    @Autowired
    private JwtConfig jwtConfig;

    @PostMapping("/request-otp")
    public ResponseEntity<?> requestOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String phone = request.get("phone");
            
            if ((email == null || email.trim().isEmpty()) && 
                (phone == null || phone.trim().isEmpty())) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Email or phone is required"));
            }
            
            boolean success = authService.requestOtp(email, phone);
            
            if (success) {
                return ResponseEntity.ok()
                    .body(Map.of("message", "OTP sent successfully"));
            } else {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to send OTP"));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Internal server error: " + e.getMessage()));
        }
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String phone = request.get("phone");
            String token = request.get("token");

            if (token == null || token.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "OTP token is required"));
            }

            Map<String, Object> result = authService.verifyOtp(email, phone, token);

            if (result.containsKey("error")) {
                return ResponseEntity.badRequest().body(result);
            } else {
                // Extract user information from Supabase response
                @SuppressWarnings("unchecked")
                Map<String, Object> user = (Map<String, Object>) result.get("user");
                if (user == null) {
                    return ResponseEntity.badRequest()
                        .body(Map.of("error", "Invalid user data from authentication"));
                }

                String userId = (String) user.get("id");
                String userEmail = email != null ? email : (String) user.get("email");
                String userPhone = phone != null ? phone : (String) user.get("phone");

                // Try multiple sources for user name
                String userName = null;
                if (user.get("user_metadata") instanceof Map) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> userMetadata = (Map<String, Object>) user.get("user_metadata");
                    userName = (String) userMetadata.get("name");
                }
                if (userName == null) {
                    userName = (String) user.get("name");
                }
                if (userName == null) {
                    userName = userEmail != null ? userEmail.split("@")[0] : "User";
                }

                // Ensure we have required fields
                if (userId == null) {
                    return ResponseEntity.badRequest()
                        .body(Map.of("error", "User ID not found"));
                }
                if (userEmail == null) {
                    return ResponseEntity.badRequest()
                        .body(Map.of("error", "User email not found"));
                }

                // Generate backend JWT token
                String jwtToken = jwtConfig.generateToken(userId, userEmail, userName, userPhone);

                // Return backend JWT token to frontend
                Map<String, Object> response = new HashMap<>();
                response.put("access_token", jwtToken);
                response.put("token_type", "Bearer");
                response.put("expires_in", 86400); // 24 hours

                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Internal server error: " + e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyJwt(@RequestHeader("Authorization") String jwt) {
        try {
            boolean valid = authService.verifyJwt(jwt);
            if (valid) {
                return ResponseEntity.ok()
                    .body(Map.of("valid", true, "message", "JWT valid"));
            } else {
                return ResponseEntity.status(401)
                    .body(Map.of("valid", false, "message", "Invalid JWT"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(401)
                .body(Map.of("valid", false, "message", "JWT verification failed"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader("Authorization") String jwt) {
        try {
            if (!authService.verifyJwt(jwt)) {
                return ResponseEntity.status(401)
                    .body(Map.of("error", "Invalid or expired token"));
            }
            
            User user = authService.getUserFromJwt(jwt);
            if (user != null) {
                return ResponseEntity.ok(user);
            } else {
                return ResponseEntity.status(404)
                    .body(Map.of("error", "User not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to get user info: " + e.getMessage()));
        }
    }

    @PostMapping("/status")
    public ResponseEntity<?> updateStatus(
            @RequestHeader("Authorization") String jwt,
            @RequestBody Map<String, Boolean> request) {
        try {
            if (!authService.verifyJwt(jwt)) {
                return ResponseEntity.status(401)
                    .body(Map.of("error", "Invalid or expired token"));
            }
            
            User user = authService.getUserFromJwt(jwt);
            if (user == null) {
                return ResponseEntity.status(404)
                    .body(Map.of("error", "User not found"));
            }
            
            Boolean isOnline = request.get("isOnline");
            if (isOnline != null) {
                authService.updateUserStatus(user.getId().toString(), isOnline);
                return ResponseEntity.ok()
                    .body(Map.of("message", "Status updated successfully"));
            } else {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "isOnline field is required"));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to update status: " + e.getMessage()));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok()
            .body(Map.of("status", "healthy", "service", "auth"));
    }
}
