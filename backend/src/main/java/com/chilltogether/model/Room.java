package com.chilltogether.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Room model representing a ChillTogether room
 */
public class Room {
    
    private UUID id;
    private String name;
    private String description;
    private UUID createdBy;
    private boolean isActive = true;
    private boolean isPrivate = false;
    
    @JsonIgnore // Don't expose password hash in API responses
    private String passwordHash;
    
    private Integer maxParticipants = 50;
    private boolean allowScreenShare = true;
    private boolean allowChat = true;
    private boolean allowVoice = true;
    private boolean allowVideo = true;
    private String roomType = "video_call"; // video_call, watch_party, meeting
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    private transient int currentParticipants = 0;
    private transient String createdByName;
    
    public Room() {
        this.id = UUID.randomUUID();
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public Room(String name, UUID createdBy) {
        this();
        this.name = name;
        this.createdBy = createdBy;
    }
    
    public Room(String name, String description, UUID createdBy, String roomType) {
        this();
        this.name = name;
        this.description = description;
        this.createdBy = createdBy;
        this.roomType = roomType != null ? roomType : "video_call";
    }
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
        this.updatedAt = LocalDateTime.now();
    }
    
    public UUID getCreatedBy() {
        return createdBy;
    }
    
    public void setCreatedBy(UUID createdBy) {
        this.createdBy = createdBy;
    }
    
    @JsonProperty("isActive")
    public boolean isActive() {
        return isActive;
    }
    
    public void setActive(boolean active) {
        isActive = active;
        this.updatedAt = LocalDateTime.now();
    }
    
    @JsonProperty("isPrivate")
    public boolean isPrivate() {
        return isPrivate;
    }
    
    public void setPrivate(boolean aPrivate) {
        isPrivate = aPrivate;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getPasswordHash() {
        return passwordHash;
    }
    
    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
        this.updatedAt = LocalDateTime.now();
    }
    
    public Integer getMaxParticipants() {
        return maxParticipants;
    }
    
    public void setMaxParticipants(Integer maxParticipants) {
        this.maxParticipants = maxParticipants;
        this.updatedAt = LocalDateTime.now();
    }
    
    @JsonProperty("allowScreenShare")
    public boolean isAllowScreenShare() {
        return allowScreenShare;
    }
    
    public void setAllowScreenShare(boolean allowScreenShare) {
        this.allowScreenShare = allowScreenShare;
        this.updatedAt = LocalDateTime.now();
    }
    
    @JsonProperty("allowChat")
    public boolean isAllowChat() {
        return allowChat;
    }
    
    public void setAllowChat(boolean allowChat) {
        this.allowChat = allowChat;
        this.updatedAt = LocalDateTime.now();
    }
    
    @JsonProperty("allowVoice")
    public boolean isAllowVoice() {
        return allowVoice;
    }
    
    public void setAllowVoice(boolean allowVoice) {
        this.allowVoice = allowVoice;
        this.updatedAt = LocalDateTime.now();
    }
    
    @JsonProperty("allowVideo")
    public boolean isAllowVideo() {
        return allowVideo;
    }
    
    public void setAllowVideo(boolean allowVideo) {
        this.allowVideo = allowVideo;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getRoomType() {
        return roomType;
    }
    
    public void setRoomType(String roomType) {
        this.roomType = roomType;
        this.updatedAt = LocalDateTime.now();
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public int getCurrentParticipants() {
        return currentParticipants;
    }
    
    public void setCurrentParticipants(int currentParticipants) {
        this.currentParticipants = currentParticipants;
    }
    
    public String getCreatedByName() {
        return createdByName;
    }
    
    public void setCreatedByName(String createdByName) {
        this.createdByName = createdByName;
    }
    
    public boolean isFull() {
        return currentParticipants >= maxParticipants;
    }
    
    public boolean hasPassword() {
        return passwordHash != null && !passwordHash.isEmpty();
    }
    
    public void updateSettings(boolean allowScreenShare, boolean allowChat, 
                              boolean allowVoice, boolean allowVideo) {
        this.allowScreenShare = allowScreenShare;
        this.allowChat = allowChat;
        this.allowVoice = allowVoice;
        this.allowVideo = allowVideo;
        this.updatedAt = LocalDateTime.now();
    }
    
    @Override
    public String toString() {
        return String.format("Room{id=%s, name='%s', type='%s', participants=%d/%d, isActive=%s}", 
                            id, name, roomType, currentParticipants, maxParticipants, isActive);
    }
}
