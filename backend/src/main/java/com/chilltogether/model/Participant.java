package com.chilltogether.model;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;
import java.util.UUID;

public class Participant {
    
    private UUID id;
    private UUID roomId;
    private UUID userId;
    private boolean isHost = false;
    private boolean isModerator = false;
    private LocalDateTime joinedAt;
    private LocalDateTime leftAt;
    private boolean isActive = true;
    private String permissions;
    
    private transient String userName;
    private transient String userAvatarUrl;
    private transient String userStatus;
    
    public Participant() {
        this.id = UUID.randomUUID();
        this.joinedAt = LocalDateTime.now();
    }
    
    public Participant(UUID roomId, UUID userId) {
        this();
        this.roomId = roomId;
        this.userId = userId;
    }
    
    public Participant(UUID roomId, UUID userId, boolean isHost) {
        this();
        this.roomId = roomId;
        this.userId = userId;
        this.isHost = isHost;
        this.isModerator = isHost;
    }
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public UUID getRoomId() {
        return roomId;
    }
    
    public void setRoomId(UUID roomId) {
        this.roomId = roomId;
    }
    
    public UUID getUserId() {
        return userId;
    }
    
    public void setUserId(UUID userId) {
        this.userId = userId;
    }
    
    @JsonProperty("isHost")
    public boolean isHost() {
        return isHost;
    }
    
    public void setHost(boolean host) {
        isHost = host;
        if (host) {
            this.isModerator = true;
        }
    }
    
    @JsonProperty("isModerator")
    public boolean isModerator() {
        return isModerator;
    }
    
    public void setModerator(boolean moderator) {
        isModerator = moderator;
    }
    
    public LocalDateTime getJoinedAt() {
        return joinedAt;
    }
    
    public void setJoinedAt(LocalDateTime joinedAt) {
        this.joinedAt = joinedAt;
    }
    
    public LocalDateTime getLeftAt() {
        return leftAt;
    }
    
    public void setLeftAt(LocalDateTime leftAt) {
        this.leftAt = leftAt;
    }
    
    @JsonProperty("isActive")
    public boolean isActive() {
        return isActive;
    }
    
    public void setActive(boolean active) {
        isActive = active;
        if (!active && leftAt == null) {
            this.leftAt = LocalDateTime.now();
        }
    }
    
    public String getPermissions() {
        return permissions;
    }
    
    public void setPermissions(String permissions) {
        this.permissions = permissions;
    }
    
    public String getUserName() {
        return userName;
    }
    
    public void setUserName(String userName) {
        this.userName = userName;
    }
    
    public String getUserAvatarUrl() {
        return userAvatarUrl;
    }
    
    public void setUserAvatarUrl(String userAvatarUrl) {
        this.userAvatarUrl = userAvatarUrl;
    }
    
    public String getUserStatus() {
        return userStatus;
    }
    
    public void setUserStatus(String userStatus) {
        this.userStatus = userStatus;
    }
    
    public void leave() {
        this.isActive = false;
        this.leftAt = LocalDateTime.now();
    }
    
    public boolean hasModeratorPrivileges() {
        return isHost || isModerator;
    }
    
    public long getSessionDurationMinutes() {
        LocalDateTime endTime = leftAt != null ? leftAt : LocalDateTime.now();
        return java.time.Duration.between(joinedAt, endTime).toMinutes();
    }
    
    @Override
    public String toString() {
        return String.format("Participant{id=%s, roomId=%s, userId=%s, isHost=%s, isModerator=%s, isActive=%s}", 
                            id, roomId, userId, isHost, isModerator, isActive);
    }
}
