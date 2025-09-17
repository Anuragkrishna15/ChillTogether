package com.chilltogether.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.chilltogether.service.RoomService;
import com.chilltogether.dto.SendMessageRequest;
import com.chilltogether.util.SecurityUtils;

import jakarta.validation.Valid;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/rooms")
public class RoomController {
    
    @Autowired
    private RoomService roomService;

    @PostMapping("/create")
    public ResponseEntity<?> createRoom(
            @RequestHeader(value = "Authorization", required = false) String jwt,
            @RequestBody Map<String, Object> roomData) {
        try {
            // Basic validation
            if (roomData == null || roomData.get("name") == null || roomData.get("name").toString().trim().isEmpty()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("error", "Room name is required");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Sanitize input
            String name = SecurityUtils.sanitizeInput(roomData.get("name").toString());
            String description = roomData.get("description") != null ?
                SecurityUtils.sanitizeInput(roomData.get("description").toString()) : null;

            if (!SecurityUtils.isValidRoomName(name)) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("error", "Invalid room name");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Update sanitized values
            roomData.put("name", name);
            if (description != null) {
                roomData.put("description", description);
            }

            Map<String, Object> result = roomService.createRoom(jwt, roomData);

            if (result.containsKey("error")) {
                return ResponseEntity.badRequest().body(result);
            } else {
                return ResponseEntity.ok(result);
            }
        } catch (Exception e) {
            String sanitizedError = SecurityUtils.sanitizeErrorMessage(e.getMessage(), false);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to create room: " + sanitizedError);
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @PostMapping("/join")
    public ResponseEntity<?> joinRoom(
            @RequestHeader(value = "Authorization", required = false) String jwt,
            @RequestParam String roomId) {
        try {
            if (roomId == null || roomId.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Room ID is required"));
            }
            
            Map<String, Object> result = roomService.joinRoom(jwt, roomId.trim());
            
            if (result.containsKey("error")) {
                return ResponseEntity.badRequest().body(result);
            } else {
                return ResponseEntity.ok(result);
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to join room: " + e.getMessage()));
        }
    }

    @GetMapping("/{roomId}")
    public ResponseEntity<?> getRoom(
            @RequestHeader(value = "Authorization", required = false) String jwt,
            @PathVariable String roomId) {
        try {
            if (roomId == null || roomId.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Room ID is required"));
            }
            
            Map<String, Object> result = roomService.getRoom(jwt, roomId.trim());
            
            if (result.containsKey("error")) {
                return ResponseEntity.badRequest().body(result);
            } else {
                return ResponseEntity.ok(result);
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to get room: " + e.getMessage()));
        }
    }

    @PostMapping("/{roomId}/leave")
    public ResponseEntity<?> leaveRoom(
            @RequestHeader(value = "Authorization", required = false) String jwt,
            @PathVariable String roomId) {
        try {
            if (roomId == null || roomId.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Room ID is required"));
            }
            
            Map<String, Object> result = roomService.leaveRoom(jwt, roomId.trim());
            
            if (result.containsKey("error")) {
                return ResponseEntity.badRequest().body(result);
            } else {
                return ResponseEntity.ok(result);
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to leave room: " + e.getMessage()));
        }
    }

    @PostMapping("/{roomId}/message")
    public ResponseEntity<?> sendMessage(
            @RequestHeader(value = "Authorization", required = false) String jwt,
            @PathVariable String roomId,
            @Valid @RequestBody SendMessageRequest messageData) {
        try {
            System.out.println("=== SEND MESSAGE CONTROLLER ===");
            System.out.println("Room ID: " + roomId);
            System.out.println("Message data: " + messageData);
            System.out.println("Message content: '" + messageData.getContent() + "'");

            if (!SecurityUtils.isValidRoomId(roomId)) {
                System.out.println("Invalid room ID format: " + roomId);
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid room ID format"));
            }

            // Sanitize message content
            String sanitizedMessage = SecurityUtils.sanitizeInput(messageData.getContent());
            System.out.println("Sanitized message: '" + sanitizedMessage + "'");

            if (!SecurityUtils.isValidMessageContent(sanitizedMessage)) {
                System.out.println("Invalid message content after validation");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid message content"));
            }

            Map<String, Object> result = roomService.sendMessage(jwt, roomId.trim(), sanitizedMessage);

            if (result.containsKey("error")) {
                System.out.println("RoomService error: " + result.get("error"));
                return ResponseEntity.badRequest().body(result);
            } else {
                System.out.println("Message sent successfully");
                return ResponseEntity.ok(result);
            }
        } catch (Exception e) {
            String sanitizedError = SecurityUtils.sanitizeErrorMessage(e.getMessage(), false);
            System.out.println("Exception in sendMessage: " + e.getMessage());
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to send message: " + sanitizedError));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok()
            .body(Map.of("status", "healthy", "service", "rooms"));
    }
}
