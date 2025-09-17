package com.chilltogether.controller;

import com.chilltogether.model.Message;
import com.chilltogether.service.RoomService;
import com.chilltogether.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.util.UUID;

@Controller
public class ChatController {

    private static final Logger logger = LoggerFactory.getLogger(ChatController.class);

    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    @Autowired
    private RoomService roomService;
    
    @Autowired
    private AuthService authService;

    @MessageMapping("/chat/{roomId}")
    public void sendMessage(@DestinationVariable String roomId,
                           Message message,
                           SimpMessageHeaderAccessor headerAccessor,
                           Principal principal) {
        try {
            if (!StringUtils.hasText(roomId) || message == null || !StringUtils.hasText(message.getContent())) {
                logger.warn("Invalid message data received");
                return;
            }
            
            String userId = getUserIdFromSession(headerAccessor, principal);
            if (userId == null) {
                logger.warn("Unauthorized message attempt for room: {}", roomId);
                return;
            }
            
            UUID roomUUID = UUID.fromString(roomId);
            
            if (roomService.getRoomById(roomUUID) == null) {
                logger.warn("Message sent to non-existent room: {}", roomId);
                return;
            }
            
            String sanitizedContent = sanitizeMessage(message.getContent());
            if (sanitizedContent.trim().isEmpty()) {
                logger.warn("Empty message after sanitization");
                return;
            }
            
            message.setRoomId(roomUUID);
            message.setSenderId(UUID.fromString(userId));
            message.setContent(sanitizedContent);
            message.setTimestamp(java.time.LocalDateTime.now());
            
            messagingTemplate.convertAndSend("/topic/room/" + roomId + "/messages", message);
            
            logger.debug("Message sent to room {} by user {}", roomId, userId);
            
        } catch (IllegalArgumentException e) {
            logger.error("Invalid UUID format: {}", e.getMessage());
        } catch (Exception e) {
            logger.error("Error sending message: {}", e.getMessage());
        }
    }

    @MessageMapping("/join/{roomId}")
    public void joinRoom(@DestinationVariable String roomId,
                        SimpMessageHeaderAccessor headerAccessor,
                        Principal principal) {
        try {
            String userId = getUserIdFromSession(headerAccessor, principal);
            if (userId == null) {
                logger.warn("Unauthorized join attempt for room: {}", roomId);
                return;
            }
            
            UUID roomUUID = UUID.fromString(roomId);
            
            if (roomService.getRoomById(roomUUID) == null) {
                logger.warn("Join attempt to non-existent room: {}", roomId);
                return;
            }
            
            Message systemMessage = new Message();
            systemMessage.setRoomId(roomUUID);
            systemMessage.setSenderId(UUID.fromString(userId));
            systemMessage.setContent("User joined the room");
            systemMessage.setMessageType("system");
            systemMessage.setTimestamp(java.time.LocalDateTime.now());
            
            messagingTemplate.convertAndSend("/topic/room/" + roomId + "/events",
                java.util.Map.of(
                    "type", "user_joined",
                    "userId", userId,
                    "timestamp", System.currentTimeMillis()
                ));
            
            logger.debug("User {} joined room {}", userId, roomId);
            
        } catch (IllegalArgumentException e) {
            logger.error("Invalid UUID format: {}", e.getMessage());
        } catch (Exception e) {
            logger.error("Error handling user join: {}", e.getMessage());
        }
    }

    @MessageMapping("/leave/{roomId}")
    public void leaveRoom(@DestinationVariable String roomId,
                         SimpMessageHeaderAccessor headerAccessor,
                         Principal principal) {
        try {
            String userId = getUserIdFromSession(headerAccessor, principal);
            if (userId == null) {
                return;
            }
            
            UUID.fromString(roomId);
            
            messagingTemplate.convertAndSend("/topic/room/" + roomId + "/events",
                java.util.Map.of(
                    "type", "user_left",
                    "userId", userId,
                    "timestamp", System.currentTimeMillis()
                ));
            
            logger.debug("User {} left room {}", userId, roomId);
            
        } catch (IllegalArgumentException e) {
            logger.error("Invalid UUID format: {}", e.getMessage());
        } catch (Exception e) {
            logger.error("Error handling user leave: {}", e.getMessage());
        }
    }

    private String getUserIdFromSession(SimpMessageHeaderAccessor headerAccessor, Principal principal) {
        try {
            java.util.Map<String, Object> sessionAttributes = headerAccessor.getSessionAttributes();
            if (sessionAttributes != null) {
                Object userId = sessionAttributes.get("userId");
                if (userId != null) {
                    return userId.toString();
                }
            }
 
            if (principal != null) {
                return principal.getName();
            }
 
            String jwt = getJwtFromSession(headerAccessor);
            if (jwt != null) {
                com.chilltogether.model.User user = authService.getUserFromJwt("Bearer " + jwt);
                if (user != null) {
                    return user.getId().toString();
                }
            }

            return null;
        } catch (Exception e) {
            logger.error("Error extracting user ID from session: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Extract JWT token from WebSocket session
     */
    private String getJwtFromSession(SimpMessageHeaderAccessor headerAccessor) {
        try {
            java.util.Map<String, Object> sessionAttributes = headerAccessor.getSessionAttributes();
            if (sessionAttributes != null) {
                Object jwt = sessionAttributes.get("jwt");
                if (jwt != null) {
                    return jwt.toString();
                }
            }

            // Try to get from native headers
            Object authHeader = headerAccessor.getFirstNativeHeader("Authorization");
            if (authHeader != null) {
                String token = authHeader.toString();
                if (token.startsWith("Bearer ")) {
                    return token.substring(7);
                }
                return token;
            }

            return null;
        } catch (Exception e) {
            logger.error("Error extracting JWT from session: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Sanitize message content to prevent XSS and other attacks
     */
    private String sanitizeMessage(String content) {
        if (content == null) {
            return "";
        }
        
        // Basic HTML encoding to prevent XSS
        return content.replace("<", "&lt;")
                     .replace(">", "&gt;")
                     .replace("\"", "&quot;")
                     .replace("'", "&#x27;")
                     .replace("&", "&amp;")
                     .trim();
    }
}
