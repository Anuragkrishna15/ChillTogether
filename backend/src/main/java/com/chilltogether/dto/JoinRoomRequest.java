package com.chilltogether.dto;

/**
 * Request DTO for joining a room
 */
public class JoinRoomRequest {
    
    private String roomId;
    private String password;
    
    public JoinRoomRequest() {}
    
    public JoinRoomRequest(String roomId) {
        this.roomId = roomId;
    }
    
    public JoinRoomRequest(String roomId, String password) {
        this.roomId = roomId;
        this.password = password;
    }
    
    public String getRoomId() {
        return roomId;
    }
    
    public void setRoomId(String roomId) {
        this.roomId = roomId;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
    
    public boolean hasPassword() {
        return password != null && !password.trim().isEmpty();
    }
    
    public boolean isValid() {
        return roomId != null && !roomId.trim().isEmpty();
    }
    
    @Override
    public String toString() {
        return String.format("JoinRoomRequest{roomId='%s', hasPassword=%s}", 
                            roomId, hasPassword());
    }
}
