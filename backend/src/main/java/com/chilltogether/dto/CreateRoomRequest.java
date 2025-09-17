package com.chilltogether.dto;

import jakarta.validation.constraints.*;
import org.hibernate.validator.constraints.Length;

public class CreateRoomRequest {

    @NotBlank(message = "Room name is required")
    @Length(min = 1, max = 100, message = "Room name must be between 1 and 100 characters")
    private String name;

    @Length(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    private String roomType = "video_call";

    @Min(value = 1, message = "Maximum participants must be at least 1")
    @Max(value = 100, message = "Maximum participants cannot exceed 100")
    private Integer maxParticipants = 50;

    private boolean isPrivate = false;

    @Length(min = 4, max = 50, message = "Password must be between 4 and 50 characters")
    private String password;
    
    private boolean allowScreenShare = true;
    private boolean allowChat = true;
    private boolean allowVoice = true;
    private boolean allowVideo = true;
    
    public CreateRoomRequest() {}
    
    public CreateRoomRequest(String name, String roomType) {
        this.name = name;
        this.roomType = roomType;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getRoomType() {
        return roomType;
    }
    
    public void setRoomType(String roomType) {
        this.roomType = roomType;
    }
    
    public Integer getMaxParticipants() {
        return maxParticipants;
    }
    
    public void setMaxParticipants(Integer maxParticipants) {
        this.maxParticipants = maxParticipants;
    }
    
    public boolean isPrivate() {
        return isPrivate;
    }
    
    public void setPrivate(boolean aPrivate) {
        isPrivate = aPrivate;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
    
    public boolean isAllowScreenShare() {
        return allowScreenShare;
    }
    
    public void setAllowScreenShare(boolean allowScreenShare) {
        this.allowScreenShare = allowScreenShare;
    }
    
    public boolean isAllowChat() {
        return allowChat;
    }
    
    public void setAllowChat(boolean allowChat) {
        this.allowChat = allowChat;
    }
    
    public boolean isAllowVoice() {
        return allowVoice;
    }
    
    public void setAllowVoice(boolean allowVoice) {
        this.allowVoice = allowVoice;
    }
    
    public boolean isAllowVideo() {
        return allowVideo;
    }
    
    public void setAllowVideo(boolean allowVideo) {
        this.allowVideo = allowVideo;
    }
    
    public boolean hasPassword() {
        return password != null && !password.trim().isEmpty();
    }
    
    public boolean requiresPassword() {
        return isPrivate && hasPassword();
    }
    
    @Override
    public String toString() {
        return String.format("CreateRoomRequest{name='%s', type='%s', maxParticipants=%d, isPrivate=%s}", 
                            name, roomType, maxParticipants, isPrivate);
    }
}
