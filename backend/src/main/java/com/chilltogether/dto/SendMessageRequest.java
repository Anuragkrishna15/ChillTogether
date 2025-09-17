package com.chilltogether.dto;

import jakarta.validation.constraints.*;
import org.hibernate.validator.constraints.Length;

/**
 * Request DTO for sending messages
 */
public class SendMessageRequest {

    @NotBlank(message = "Message content is required")
    @Length(min = 1, max = 2000, message = "Message content must be between 1 and 2000 characters")
    private String content;

    @NotBlank(message = "Message type is required")
    @Pattern(regexp = "text|system", message = "Message type must be 'text' or 'system'")
    private String messageType = "text";

    private String metadata;
    
    public SendMessageRequest() {}
    
    public SendMessageRequest(String content) {
        this.content = content;
    }
    
    public SendMessageRequest(String content, String messageType) {
        this.content = content;
        this.messageType = messageType;
    }
    
    public String getContent() {
        return content;
    }
    
    public void setContent(String content) {
        this.content = content;
    }
    
    public String getMessageType() {
        return messageType;
    }
    
    public void setMessageType(String messageType) {
        this.messageType = messageType;
    }
    
    public String getMetadata() {
        return metadata;
    }
    
    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
    
    public boolean isValid() {
        return content != null && !content.trim().isEmpty() && content.length() <= 2000;
    }
    
    public boolean isTextMessage() {
        return "text".equals(messageType);
    }
    
    public boolean isSystemMessage() {
        return "system".equals(messageType);
    }
    
    @Override
    public String toString() {
        return String.format("SendMessageRequest{type='%s', content='%s'}", 
                            messageType, 
                            content != null && content.length() > 50 ? 
                                content.substring(0, 50) + "..." : content);
    }
}
