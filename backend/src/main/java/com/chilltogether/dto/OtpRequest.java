package com.chilltogether.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Request DTO for OTP verification
 */
public class OtpRequest {
    
    @Email(message = "Please provide a valid email address")
    private String email;
    
    @Pattern(regexp = "^\\+?[1-9]\\d{1,14}$", message = "Please provide a valid phone number")
    private String phone;
    
    @NotBlank(message = "OTP token is required")
    @Size(min = 6, max = 6, message = "OTP must be 6 digits")
    private String token;
    
    public OtpRequest() {}
    
    public OtpRequest(String email, String phone, String token) {
        this.email = email;
        this.phone = phone;
        this.token = token;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getPhone() {
        return phone;
    }
    
    public void setPhone(String phone) {
        this.phone = phone;
    }
    
    public String getToken() {
        return token;
    }
    
    public void setToken(String token) {
        this.token = token;
    }
    
    public boolean hasEmail() {
        return email != null && !email.trim().isEmpty();
    }
    
    public boolean hasPhone() {
        return phone != null && !phone.trim().isEmpty();
    }
    
    public boolean isValid() {
        return (hasEmail() || hasPhone()) && token != null && !token.trim().isEmpty();
    }
    
    @Override
    public String toString() {
        return String.format("OtpRequest{email='%s', phone='%s', token='%s'}", 
                            email, phone, token != null ? "***" : null);
    }
}
