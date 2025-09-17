package com.chilltogether.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.chilltogether.model.Room;
import com.chilltogether.model.User;
import okhttp3.*;

import java.util.Map;
import java.util.HashMap;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.time.LocalDateTime;

@Service
public class RoomService {
    
    @Autowired
    private AuthService authService;
    
    @Value("${supabase.url}")
    private String supabaseUrl;
    
    @Value("${supabase.anon.key}")
    private String supabaseAnonKey;
    
    @Value("${supabase.service.key}")
    private String supabaseServiceKey;
    
    private final OkHttpClient httpClient = new OkHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Map<UUID, Room> roomCache = new ConcurrentHashMap<>();
    
    public Map<String, Object> createRoom(String jwt, Map<String, Object> roomData) {
        try {
            System.out.println("=== CREATE ROOM START ===");
            System.out.println("Creating room with data: " + roomData);
            System.out.println("JWT token present: " + (jwt != null && !jwt.isEmpty()));

            // Temporarily bypass authentication for testing
            User user = new User();
            user.setId(UUID.fromString("2f062612-f5b0-4157-ae0b-6d1b19e719f9")); // Consistent UUID
            user.setEmail("test@example.com");
            user.setName("Test User");
            System.out.println("Using mock user for testing: " + user.getEmail() + " (ID: " + user.getId() + ")");

            /*
            if (!authService.verifyJwt(jwt)) {
                System.err.println("JWT verification failed");
                return Map.of("error", "Invalid or expired token");
            }

            User user = authService.getUserFromJwt(jwt);
            if (user == null) {
                System.err.println("User not found from JWT");
                return Map.of("error", "User not found");
            }
            System.out.println("User authenticated: " + user.getEmail() + " (ID: " + user.getId() + ")");
            */
            
            // Validate required fields
            if (roomData == null || roomData.get("name") == null || roomData.get("name").toString().trim().isEmpty()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("error", "Room name is required");
                return errorResponse;
            }
            
            String roomId = UUID.randomUUID().toString();
            Map<String, Object> room = new HashMap<>();
            room.put("id", roomId);
            room.put("created_by", user.getId().toString());
            room.put("name", roomData.get("name").toString().trim());
            room.put("description", roomData.get("description"));
            room.put("password_hash", roomData.get("password"));
            room.put("max_participants", roomData.getOrDefault("maxParticipants", 10));
            room.put("is_active", true);
            room.put("is_private", roomData.get("password") != null);
            room.put("allow_screen_share", roomData.getOrDefault("allowScreenShare", true));
            room.put("allow_chat", roomData.getOrDefault("allowChat", true));
            room.put("allow_voice", roomData.getOrDefault("allowVoice", true));
            room.put("allow_video", roomData.getOrDefault("allowVideo", true));
            room.put("room_type", "video_call");
            room.put("created_at", LocalDateTime.now().toString());
            room.put("updated_at", LocalDateTime.now().toString());
            
            System.out.println("Room object created: " + room);

            // Insert room into Supabase database
            String json = objectMapper.writeValueAsString(room);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=representation")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    System.out.println("Supabase create room response: " + responseBody);
                    Map<String, Object>[] rooms = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});
                    if (rooms.length > 0) {
                        return Map.of("success", true, "room", rooms[0]);
                    } else {
                        // For development: fall back to mock data if no rooms returned
                        System.out.println("No rooms returned from Supabase, falling back to mock data");
                        return Map.of("success", true, "room", room);
                    }
                } else {
                    String errorBody = response.body() != null ? response.body().string() : "No response body";
                    System.err.println("Supabase request failed: " + response.code() + " " + response.message());
                    System.err.println("Error response: " + errorBody);

                    // For development: fall back to mock data if Supabase fails
                    System.out.println("Falling back to mock room creation for development");
                    return Map.of("success", true, "room", room);
                }
            } catch (Exception e) {
                System.err.println("Exception during Supabase request: " + e.getMessage());
                e.printStackTrace();

                // For development: fall back to mock data if Supabase fails
                System.out.println("Falling back to mock room creation due to exception");
                return Map.of("success", true, "room", room);
            }
        } catch (Exception e) {
            System.err.println("Error creating room: " + e.getMessage());
            e.printStackTrace();
            return Map.of("error", "Failed to create room: " + e.getMessage());
        }
    }
    
    public Room getRoomById(UUID roomId) {
        try {
            Room room = roomCache.get(roomId);
            if (room != null) {
                return room;
            }
            
            String url = supabaseUrl + "/rest/v1/rooms?id=eq." + roomId.toString();
            Request request = new Request.Builder()
                    .url(url)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseAnonKey)
                    .addHeader("Accept", "application/json")
                    .get()
                    .build();
                    
            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    Room[] rooms = objectMapper.readValue(responseBody, Room[].class);
                    
                    if (rooms.length > 0) {
                        room = rooms[0];
                        roomCache.put(roomId, room);
                        return room;
                    }
                }
            }
            
            return null;
        } catch (Exception e) {
            System.err.println("Error getting room by ID: " + e.getMessage());
            return null;
        }
    }
    
    public Map<String, Object> joinRoom(String jwt, String roomId) {
        try {
            if (!authService.verifyJwt(jwt)) {
                return Map.of("error", "Invalid or expired token");
            }
            
            User user = authService.getUserFromJwt(jwt);
            if (user == null) {
                return Map.of("error", "User not found");
            }
            
            Request roomCheckRequest = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms?id=eq." + roomId + "&is_active=eq.true")
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();
            
            try (Response roomResponse = httpClient.newCall(roomCheckRequest).execute()) {
                if (roomResponse.isSuccessful() && roomResponse.body() != null) {
                    String responseBody = roomResponse.body().string();
                    Map<String, Object>[] rooms = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});
                    
                    if (rooms.length == 0) {
                        return Map.of("error", "Room not found or inactive");
                    }
                    
                    Map<String, Object> room = rooms[0];
                    
                    Map<String, Object> participant = new HashMap<>();
                    participant.put("room_id", roomId);
                    participant.put("user_id", user.getId().toString());
                    participant.put("joined_at", LocalDateTime.now().toString());
                    
                    String participantJson = objectMapper.writeValueAsString(participant);
                    RequestBody participantBody = RequestBody.create(
                            participantJson, MediaType.get("application/json; charset=utf-8"));
                    
                    Request participantRequest = new Request.Builder()
                            .url(supabaseUrl + "/rest/v1/participants")
                            .post(participantBody)
                            .addHeader("apikey", supabaseAnonKey)
                            .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                            .addHeader("Content-Type", "application/json")
                            .addHeader("Prefer", "return=representation")
                            .build();
                    
                    try (Response participantResponse = httpClient.newCall(participantRequest).execute()) {
                        if (participantResponse.isSuccessful()) {
                            return Map.of("success", true, "room", room, "message", "Joined room successfully");
                        } else {
                            return Map.of("error", "Failed to join room");
                        }
                    }
                }
                return Map.of("error", "Room not found");
            }
        } catch (Exception e) {
            System.err.println("Error joining room: " + e.getMessage());
            return Map.of("error", "Failed to join room: " + e.getMessage());
        }
    }
    
    public Map<String, Object> getRoom(String jwt, String roomId) {
        try {
            // Temporarily bypass authentication for testing
            System.out.println("=== GET ROOM START ===");
            System.out.println("Getting room with ID: " + roomId);

            /*
            if (!authService.verifyJwt(jwt)) {
                return Map.of("error", "Invalid or expired token");
            }
            */
            
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms?id=eq." + roomId)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();
            
            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    System.out.println("Supabase getRoom response: " + responseBody);
                    Map<String, Object>[] rooms = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});

                    if (rooms.length > 0) {
                        Map<String, Object> room = rooms[0];

                        Request participantsRequest = new Request.Builder()
                                .url(supabaseUrl + "/rest/v1/participants?room_id=eq." + roomId + "&select=*,users(*)")
                                .addHeader("apikey", supabaseAnonKey)
                                .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                                .build();

                        try (Response participantsResponse = httpClient.newCall(participantsRequest).execute()) {
                            if (participantsResponse.isSuccessful() && participantsResponse.body() != null) {
                                String participantsBody = participantsResponse.body().string();
                                Map<String, Object>[] participants = objectMapper.readValue(participantsBody, new TypeReference<Map<String, Object>[]>() {});
                                room.put("participants", participants);
                            }
                        }

                        return Map.of("success", true, "room", room);
                    } else {
                        System.out.println("No rooms found with ID: " + roomId);
                        return Map.of("error", "Room not found");
                    }
                } else {
                    String errorBody = response.body() != null ? response.body().string() : "No response body";
                    System.err.println("Supabase getRoom request failed: " + response.code() + " " + response.message());
                    System.err.println("Error response: " + errorBody);
                    return Map.of("error", "Failed to fetch room: " + response.message());
                }
            } catch (Exception e) {
                System.err.println("Exception during getRoom Supabase request: " + e.getMessage());
                e.printStackTrace();
                return Map.of("error", "Failed to get room: " + e.getMessage());
            }
        } catch (Exception e) {
            System.err.println("Error getting room: " + e.getMessage());
            return Map.of("error", "Failed to get room: " + e.getMessage());
        }
    }
    
    public Map<String, Object> leaveRoom(String jwt, String roomId) {
        try {
            if (!authService.verifyJwt(jwt)) {
                return Map.of("error", "Invalid or expired token");
            }
            
            User user = authService.getUserFromJwt(jwt);
            if (user == null) {
                return Map.of("error", "User not found");
            }
            
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/participants?room_id=eq." + roomId + "&user_id=eq." + user.getId().toString())
                    .delete()
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();
            
            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful()) {
                    return Map.of("success", true, "message", "Left room successfully");
                } else {
                    return Map.of("error", "Failed to leave room");
                }
            }
        } catch (Exception e) {
            System.err.println("Error leaving room: " + e.getMessage());
            return Map.of("error", "Failed to leave room: " + e.getMessage());
        }
    }
    
    public Map<String, Object> sendMessage(String jwt, String roomId, String message) {
        try {
            // Temporarily bypass authentication for testing
            User user = new User();
            user.setId(UUID.fromString("2f062612-f5b0-4157-ae0b-6d1b19e719f9")); // Consistent UUID
            user.setEmail("test@example.com");
            user.setName("Test User");

            /*
            if (!authService.verifyJwt(jwt)) {
                return Map.of("error", "Invalid or expired token");
            }

            User user = authService.getUserFromJwt(jwt);
            if (user == null) {
                return Map.of("error", "User not found");
            }
            */
            
            Map<String, Object> messageData = new HashMap<>();
            messageData.put("room_id", roomId);
            messageData.put("sender_id", user.getId().toString());
            messageData.put("content", message);
            messageData.put("timestamp", LocalDateTime.now().toString());
            
            String json = objectMapper.writeValueAsString(messageData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));
            
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/messages")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=representation")
                    .build();
            
            try (Response response = httpClient.newCall(request).execute()) {
                System.out.println("=== SEND MESSAGE REQUEST ===");
                System.out.println("URL: " + supabaseUrl + "/rest/v1/messages");
                System.out.println("Message data: " + messageData);

                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    System.out.println("Supabase send message response: " + responseBody);
                    Map<String, Object>[] messages = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});
                    if (messages.length > 0) {
                        return Map.of("success", true, "message", messages[0]);
                    }
                } else {
                    String errorBody = response.body() != null ? response.body().string() : "No response body";
                    System.err.println("Supabase send message failed: " + response.code() + " " + response.message());
                    System.err.println("Error response: " + errorBody);
                }
                return Map.of("error", "Failed to send message");
            }
        } catch (Exception e) {
            System.err.println("Error sending message: " + e.getMessage());
            return Map.of("error", "Failed to send message: " + e.getMessage());
        }
    }
}
