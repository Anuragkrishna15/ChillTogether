package com.chilltogether.util;

import org.springframework.util.StringUtils;

import java.util.regex.Pattern;

/**
 * Utility class for security-related operations including input sanitization
 */
public class SecurityUtils {

    // Pattern for basic XSS prevention - blocks common script tags
    private static final Pattern XSS_PATTERN = Pattern.compile(
        "<script[^>]*>.*?</script>",
        Pattern.CASE_INSENSITIVE | Pattern.DOTALL
    );

    // Pattern for SQL injection prevention - basic detection
    private static final Pattern SQL_INJECTION_PATTERN = Pattern.compile(
        ".*(\\b(union|select|insert|update|delete|drop|create|alter)\\b).*",
        Pattern.CASE_INSENSITIVE
    );

    /**
     * Sanitize user input to prevent XSS attacks
     */
    public static String sanitizeInput(String input) {
        if (!StringUtils.hasText(input)) {
            return input;
        }

        // Remove script tags
        String sanitized = XSS_PATTERN.matcher(input).replaceAll("");

        // Trim whitespace
        sanitized = sanitized.trim();

        return sanitized;
    }

    /**
     * Validate input against basic SQL injection patterns
     */
    public static boolean containsSqlInjection(String input) {
        if (!StringUtils.hasText(input)) {
            return false;
        }

        return SQL_INJECTION_PATTERN.matcher(input).matches();
    }

    /**
     * Validate room ID format (UUID)
     */
    public static boolean isValidRoomId(String roomId) {
        if (!StringUtils.hasText(roomId)) {
            return false;
        }

        // Basic UUID validation
        return roomId.matches("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$");
    }

    /**
     * Sanitize error messages for production
     */
    public static String sanitizeErrorMessage(String errorMessage, boolean isProduction) {
        if (!isProduction) {
            return errorMessage; // Return full error in development
        }

        // In production, return generic error messages
        if (errorMessage != null && errorMessage.toLowerCase().contains("sql")) {
            return "Database error occurred";
        }

        if (errorMessage != null && errorMessage.toLowerCase().contains("authentication")) {
            return "Authentication failed";
        }

        return "An error occurred. Please try again.";
    }

    /**
     * Validate message content length and content
     */
    public static boolean isValidMessageContent(String content) {
        if (!StringUtils.hasText(content)) {
            return false;
        }

        // Check length
        if (content.length() > 2000) {
            return false;
        }

        // Check for SQL injection
        if (containsSqlInjection(content)) {
            return false;
        }

        return true;
    }

    /**
     * Validate room name
     */
    public static boolean isValidRoomName(String name) {
        if (!StringUtils.hasText(name)) {
            return false;
        }

        // Check length
        if (name.length() < 1 || name.length() > 100) {
            return false;
        }

        // Check for SQL injection
        if (containsSqlInjection(name)) {
            return false;
        }

        return true;
    }
}