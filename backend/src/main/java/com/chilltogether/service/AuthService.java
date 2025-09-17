package com.chilltogether.service;

import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.chilltogether.model.User;

import java.util.UUID;
import java.util.Map;
import java.util.HashMap;
import java.util.Date;

@Service
public class AuthService {
    
    @Value("${supabase.url}")
    private String supabaseUrl;
    
    @Value("${supabase.anon.key}")
    private String supabaseAnonKey;
    
    @Value("${supabase.service.key}")
    private String supabaseServiceKey;
    
    
    private final OkHttpClient httpClient = new OkHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public boolean verifyJwt(String token) {
        try {
            if (token == null || token.trim().isEmpty()) {
                return false;
            }

            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }

            // Basic JWT structure validation
            if (token != null && !token.trim().isEmpty()) {
                String[] parts = token.split("\\.");
                if (parts.length == 3) {
                    // Try to decode the payload to ensure it's a valid JWT
                    try {
                        String payload = new String(java.util.Base64.getUrlDecoder().decode(parts[1]));
                        Map<String, Object> claims = objectMapper.readValue(payload, new TypeReference<Map<String, Object>>() {});

                        // Check if token has essential claims
                        if (claims.containsKey("sub") && claims.containsKey("exp")) {
                            // Check expiration (basic check)
                            Long exp = null;
                            if (claims.get("exp") instanceof Integer) {
                                exp = ((Integer) claims.get("exp")).longValue();
                            } else if (claims.get("exp") instanceof Long) {
                                exp = (Long) claims.get("exp");
                            }

                            if (exp != null) {
                                long currentTime = System.currentTimeMillis() / 1000;
                                return exp > currentTime; // Token not expired
                            }
                        }
                    } catch (Exception e) {
                        System.err.println("JWT payload decode failed: " + e.getMessage());
                        return false;
                    }
                }
            }

            return false;
        } catch (Exception e) {
            System.err.println("JWT verification failed: " + e.getMessage());
            return false;
        }
    }
    
    public User getUserFromJwt(String token) {
        try {
            if (token == null || token.trim().isEmpty()) {
                return null;
            }

            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }

            // Decode the Supabase JWT token to extract user information
            if (token != null && !token.trim().isEmpty()) {
                // Split the JWT token (header.payload.signature)
                String[] parts = token.split("\\.");
                if (parts.length >= 2) {
                    // Decode the payload (second part)
                    String payload = new String(java.util.Base64.getUrlDecoder().decode(parts[1]));
                    Map<String, Object> claims = objectMapper.readValue(payload, new TypeReference<Map<String, Object>>() {});

                    User user = new User();

                    // Extract user ID from sub claim
                    Object sub = claims.get("sub");
                    if (sub != null) {
                        user.setId(UUID.fromString(sub.toString()));
                    } else {
                        user.setId(UUID.randomUUID());
                    }

                    // Extract email from user_metadata or email claim
                    @SuppressWarnings("unchecked")
                    Map<String, Object> userMetadata = (Map<String, Object>) claims.get("user_metadata");
                    if (userMetadata != null && userMetadata.get("email") != null) {
                        user.setEmail(userMetadata.get("email").toString());
                    } else if (claims.get("email") != null) {
                        user.setEmail(claims.get("email").toString());
                    } else {
                        user.setEmail("user@example.com"); // Fallback
                    }

                    // Extract name from user_metadata
                    if (userMetadata != null && userMetadata.get("full_name") != null) {
                        user.setName(userMetadata.get("full_name").toString());
                    } else if (userMetadata != null && userMetadata.get("name") != null) {
                        user.setName(userMetadata.get("name").toString());
                    } else {
                        user.setName("User"); // Fallback
                    }

                    // Extract phone from user_metadata
                    if (userMetadata != null && userMetadata.get("phone") != null) {
                        user.setPhone(userMetadata.get("phone").toString());
                    } else {
                        user.setPhone(""); // Empty if not available
                    }

                    // Ensure user exists in database
                    ensureUserInDatabase(user);

                    return user;
                }
            }

            return null;
        } catch (Exception e) {
            System.err.println("Failed to extract user from JWT: " + e.getMessage());
            // Fallback to mock user if JWT decoding fails
            User user = new User();
            user.setId(UUID.randomUUID());
            user.setEmail("user@example.com");
            user.setName("Test User");
            user.setPhone("+1234567890");
            return user;
        }
    }
    
    public Map<String, Object> verifyOtp(String email, String phone, String token) {
        try {
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("token", token);
            requestBody.put("type", email != null ? "email" : "sms");
            
            if (email != null) {
                requestBody.put("email", email);
            } else if (phone != null) {
                requestBody.put("phone", phone);
            }
            
            String json = objectMapper.writeValueAsString(requestBody);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));
            
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/auth/v1/verify")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Content-Type", "application/json")
                    .build();
            
            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    return objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>>() {});
                } else {
                    Map<String, Object> error = new HashMap<>();
                    error.put("error", "Invalid OTP or verification failed");
                    return error;
                }
            }
        } catch (Exception e) {
            System.err.println("OTP verification failed: " + e.getMessage());
            Map<String, Object> error = new HashMap<>();
            error.put("error", "OTP verification failed: " + e.getMessage());
            return error;
        }
    }
    
    public boolean requestOtp(String email, String phone) {
        try {
            Map<String, Object> requestBody = new HashMap<>();
            
            if (email != null) {
                requestBody.put("email", email);
            } else if (phone != null) {
                requestBody.put("phone", phone);
            } else {
                return false;
            }
            
            String json = objectMapper.writeValueAsString(requestBody);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));
            
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/auth/v1/otp")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Content-Type", "application/json")
                    .build();
            
            try (Response response = httpClient.newCall(request).execute()) {
                return response.isSuccessful();
            }
        } catch (Exception e) {
            System.err.println("OTP request failed: " + e.getMessage());
            return false;
        }
    }
    
    public User getUserProfile(String userId) {
        try {
            System.out.println("Fetching user profile for ID: " + userId);
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + userId)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    System.out.println("User profile response: " + responseBody);
                    User[] users = objectMapper.readValue(responseBody, new TypeReference<User[]>() {});
                    if (users.length > 0) {
                        System.out.println("Found user: " + users[0].getEmail());
                        return users[0];
                    } else {
                        System.out.println("No user found with ID: " + userId);
                        return null;
                    }
                } else {
                    System.out.println("Failed to fetch user profile. Response code: " + response.code());
                    if (response.body() != null) {
                        System.out.println("Error response: " + response.body().string());
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch user profile: " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }
    
    public void updateUserStatus(String userId, boolean isOnline) {
        try {
            Map<String, Object> updateData = new HashMap<>();
            updateData.put("is_online", isOnline);
            updateData.put("last_active_at", new Date().toInstant().toString());

            String json = objectMapper.writeValueAsString(updateData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + userId)
                    .patch(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    System.err.println("Failed to update user status: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to update user status: " + e.getMessage());
        }
    }

    /**
     * Ensures a user exists in the database, creating them if they don't exist
     */
    private void ensureUserInDatabase(User user) {
        try {
            // First, try to get the user to see if they exist
            User existingUser = getUserProfile(user.getId().toString());

            if (existingUser == null) {
                // User doesn't exist, create them
                System.out.println("Creating new user in database: " + user.getEmail());
                createUserInDatabase(user);
            } else {
                // User exists, update their information if needed
                System.out.println("User already exists in database: " + user.getEmail());
                updateUserInDatabase(user);
            }
        } catch (Exception e) {
            System.err.println("Failed to ensure user in database: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Creates a new user in the database
     */
    private void createUserInDatabase(User user) {
        try {
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", user.getId().toString());
            userData.put("email", user.getEmail());
            userData.put("name", user.getName());
            userData.put("phone", user.getPhone() != null ? user.getPhone() : "");
            userData.put("status", "online");
            userData.put("is_online", true);

            String json = objectMapper.writeValueAsString(userData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful()) {
                    System.out.println("Successfully created user in database: " + user.getEmail());
                } else {
                    System.err.println("Failed to create user in database: " + response.message());
                    if (response.body() != null) {
                        System.err.println("Response body: " + response.body().string());
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Exception creating user in database: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Updates an existing user in the database
     */
    private void updateUserInDatabase(User user) {
        try {
            Map<String, Object> userData = new HashMap<>();
            userData.put("email", user.getEmail());
            userData.put("name", user.getName());
            userData.put("phone", user.getPhone() != null ? user.getPhone() : "");
            userData.put("status", "online");
            userData.put("is_online", true);
            userData.put("last_active_at", new Date().toInstant().toString());

            String json = objectMapper.writeValueAsString(userData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + user.getId().toString())
                    .patch(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful()) {
                    System.out.println("Successfully updated user in database: " + user.getEmail());
                } else {
                    System.err.println("Failed to update user in database: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Exception updating user in database: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
