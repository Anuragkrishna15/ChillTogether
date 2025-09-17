package com.chilltogether.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketTransportRegistration;
import org.springframework.lang.NonNull;


/**
 * WebSocket configuration for real-time communication
 * Enables STOMP messaging for room-based chat and events
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Value("${websocket.allowed.origins}")
    private String allowedOrigins;

    @Override
    public void configureMessageBroker(@NonNull MessageBrokerRegistry config) {
        // Enable a simple in-memory message broker for topic/queue destinations
        config.enableSimpleBroker("/topic", "/queue");
        
        // Set the application destination prefix for client messages
        config.setApplicationDestinationPrefixes("/app");
        
        // Set the user destination prefix for private messages
        config.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(@NonNull StompEndpointRegistry registry) {
        // Parse allowed origins from properties
        String[] origins = allowedOrigins.split(",");
        
        // Register WebSocket endpoint with SockJS fallback
        registry.addEndpoint("/ws")
                .setAllowedOrigins(origins)
                .withSockJS()
                .setHeartbeatTime(25000) // 25 seconds heartbeat
                .setDisconnectDelay(5000) // 5 seconds disconnect delay
                .setStreamBytesLimit(128 * 1024) // 128KB stream limit
                .setHttpMessageCacheSize(1000); // Cache 1000 messages
        
        // Register native WebSocket endpoint (without SockJS)
        registry.addEndpoint("/ws-native")
                .setAllowedOrigins(origins);
    }

    @Override
    public void configureWebSocketTransport(@NonNull WebSocketTransportRegistration registration) {
        // Configure transport options
        registration.setMessageSizeLimit(64 * 1024) // 64KB message size limit
                   .setSendBufferSizeLimit(512 * 1024) // 512KB send buffer
                   .setSendTimeLimit(20 * 1000) // 20 seconds send timeout
                   .setTimeToFirstMessage(30 * 1000); // 30 seconds to first message
    }
}
