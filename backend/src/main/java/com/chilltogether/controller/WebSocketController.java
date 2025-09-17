package com.chilltogether.controller;

import com.chilltogether.dto.SendMessageRequest;
import com.chilltogether.model.Message;
import com.chilltogether.model.User;
import com.chilltogether.service.AuthService;
import com.chilltogether.service.RoomService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;
import java.util.UUID;

@Controller
public class WebSocketController {

    private static final Logger logger = LoggerFactory.getLogger(WebSocketController.class);

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private RoomService roomService;

    @Autowired
    private AuthService authService;

    @MessageMapping("/room/{roomId}/message")
    @SendTo("/topic/room/{roomId}/messages")
    public Message sendMessage(@DestinationVariable String roomId,
                              @Payload SendMessageRequest request,
                              SimpMessageHeaderAccessor headerAccessor,
                              Principal principal) {
        try {
            logger.debug("Received message for room {}: {}", roomId, request);
            
            String userId = getUserIdFromSession(headerAccessor, principal);
            if (userId == null) {
                logger.warn("Unauthorized message attempt for room: {}", roomId);
                return null;
            }
 
            if (!request.isValid()) {
                logger.warn("Invalid message from user {} to room {}", userId, roomId);
                return null;
            }
 
            Map<String, Object> result = roomService.sendMessage(
                "Bearer " + getJwtFromSession(headerAccessor), 
                roomId, 
                request.getContent()
            );

            if (result.containsKey("error")) {
                logger.error("Failed to send message: {}", result.get("error"));
                return null;
            }
 
            if (result.containsKey("message")) {
                @SuppressWarnings("unchecked")
                Map<String, Object> messageData = (Map<String, Object>) result.get("message");
                
                Message message = new Message();
                message.setId(UUID.fromString((String) messageData.get("id")));
                message.setRoomId(UUID.fromString(roomId));
                message.setSenderId(UUID.fromString(userId));
                message.setContent(request.getContent());
                message.setMessageType(request.getMessageType());
                
                return message;
            }

            return null;
        } catch (Exception e) {
            logger.error("Error processing message for room {}: {}", roomId, e.getMessage());
            return null;
        }
    }

    @MessageMapping("/room/{roomId}/join")
    public void joinRoom(@DestinationVariable String roomId,
                        SimpMessageHeaderAccessor headerAccessor,
                        Principal principal) {
        try {
            String userId = getUserIdFromSession(headerAccessor, principal);
            if (userId == null) {
                logger.warn("Unauthorized join attempt for room: {}", roomId);
                return;
            }
 
            logger.info("User {} joining room {}", userId, roomId);
 
            Map<String, Object> result = roomService.joinRoom(
                "Bearer " + getJwtFromSession(headerAccessor), 
                roomId
            );

            if (!result.containsKey("error")) {
                // Notify other users in the room
                messagingTemplate.convertAndSend(
                    "/topic/room/" + roomId + "/events",
                    Map.of(
                        "type", "user_joined",
                        "userId", userId,
                        "timestamp", System.currentTimeMillis()
                    )
                );
            }
        } catch (Exception e) {
            logger.error("Error joining room {}: {}", roomId, e.getMessage());
        }
    }

    @MessageMapping("/room/{roomId}/leave")
    public void leaveRoom(@DestinationVariable String roomId,
                         SimpMessageHeaderAccessor headerAccessor,
                         Principal principal) {
        try {
            String userId = getUserIdFromSession(headerAccessor, principal);
            if (userId == null) {
                return;
            }
 
            logger.info("User {} leaving room {}", userId, roomId);
 
            messagingTemplate.convertAndSend(
                "/topic/room/" + roomId + "/events",
                Map.of(
                    "type", "user_left",
                    "userId", userId,
                    "timestamp", System.currentTimeMillis()
                )
            );
        } catch (Exception e) {
            logger.error("Error leaving room {}: {}", roomId, e.getMessage());
        }
    }

    @MessageMapping("/room/{roomId}/typing")
    public void userTyping(@DestinationVariable String roomId,
                          @Payload Map<String, Object> payload,
                          SimpMessageHeaderAccessor headerAccessor,
                          Principal principal) {
        try {
            String userId = getUserIdFromSession(headerAccessor, principal);
            if (userId == null) {
                return;
            }
 
            boolean isTyping = (Boolean) payload.getOrDefault("isTyping", false);
 
            messagingTemplate.convertAndSend(
                "/topic/room/" + roomId + "/typing",
                Map.of(
                    "userId", userId,
                    "isTyping", isTyping,
                    "timestamp", System.currentTimeMillis()
                )
            );
        } catch (Exception e) {
            logger.error("Error handling typing indicator for room {}: {}", roomId, e.getMessage());
        }
    }

    private String getUserIdFromSession(SimpMessageHeaderAccessor headerAccessor, Principal principal) {
        try {
            Map<String, Object> sessionAttributes = headerAccessor.getSessionAttributes();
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
                User user = authService.getUserFromJwt("Bearer " + jwt);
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
            Map<String, Object> sessionAttributes = headerAccessor.getSessionAttributes();
            if (sessionAttributes != null) {
                Object jwt = sessionAttributes.get("jwt");
                if (jwt != null) {
                    return jwt.toString();
                }
            }
 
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
}
