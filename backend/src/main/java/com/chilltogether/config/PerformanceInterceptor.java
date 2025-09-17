package com.chilltogether.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryUsage;

/**
 * Enhanced performance monitoring interceptor for ChillTogether
 */
@Component
public class PerformanceInterceptor implements HandlerInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(PerformanceInterceptor.class);
    private static final String START_TIME = "startTime";
    private static final String START_MEMORY = "startMemory";
    private static final String REQUEST_SIZE = "requestSize";

    // Performance thresholds (configurable)
    private static final long SLOW_REQUEST_THRESHOLD = 500; // ms
    private static final long VERY_SLOW_REQUEST_THRESHOLD = 2000; // ms
    private static final long MEMORY_WARNING_THRESHOLD = 100 * 1024 * 1024; // 100MB

    private final MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();

    @Override
    public boolean preHandle(@SuppressWarnings("null") HttpServletRequest request, @SuppressWarnings("null") HttpServletResponse response, @SuppressWarnings("null") Object handler) {
        // Record start time
        request.setAttribute(START_TIME, System.currentTimeMillis());

        // Record initial memory usage
        MemoryUsage heapUsage = memoryBean.getHeapMemoryUsage();
        request.setAttribute(START_MEMORY, heapUsage.getUsed());

        // Estimate request size
        long requestSize = estimateRequestSize(request);
        request.setAttribute(REQUEST_SIZE, requestSize);

        // Log incoming request details
        if (logger.isDebugEnabled()) {
            String clientIP = getClientIP(request);
            String userAgent = request.getHeader("User-Agent");
            logger.debug("Incoming request: {} {} from {} (Size: {} bytes) - Handler: {}",
                request.getMethod(), request.getRequestURI(), clientIP, requestSize,
                handler != null ? handler.getClass().getSimpleName() : "Unknown");
        }

        return true;
    }

    @Override
    public void afterCompletion(@SuppressWarnings("null") HttpServletRequest request, @SuppressWarnings("null") HttpServletResponse response, @SuppressWarnings("null") Object handler, @SuppressWarnings("null") Exception ex) {
        Long startTime = (Long) request.getAttribute(START_TIME);
        Long startMemory = (Long) request.getAttribute(START_MEMORY);
        Long requestSize = (Long) request.getAttribute(REQUEST_SIZE);

        if (startTime != null) {
            long duration = System.currentTimeMillis() - startTime;
            String method = request.getMethod();
            String uri = request.getRequestURI();
            int statusCode = response.getStatus();
            String clientIP = getClientIP(request);

            // Calculate memory usage
            long memoryUsed = 0;
            if (startMemory != null) {
                MemoryUsage currentHeap = memoryBean.getHeapMemoryUsage();
                memoryUsed = currentHeap.getUsed() - startMemory;
            }

            // Estimate response size
            long responseSize = estimateResponseSize(response);

            // Get user agent for analysis
            String userAgent = request.getHeader("User-Agent");
            String clientType = categorizeClient(userAgent);

            // Log performance metrics
            if (duration > VERY_SLOW_REQUEST_THRESHOLD) {
                logger.error("VERY SLOW REQUEST: {} {} took {}ms, Status: {}, Memory: {} bytes, " +
                    "Request Size: {} bytes, Response Size: {} bytes, Client: {}, User-Agent: {}",
                    method, uri, duration, statusCode, memoryUsed,
                    requestSize != null ? requestSize : 0, responseSize, clientIP, userAgent);
            } else if (duration > SLOW_REQUEST_THRESHOLD) {
                logger.warn("Slow request: {} {} took {}ms, Status: {}, Memory: {} bytes, " +
                    "Request Size: {} bytes, Response Size: {} bytes, Client: {}, Type: {}",
                    method, uri, duration, statusCode, memoryUsed,
                    requestSize != null ? requestSize : 0, responseSize, clientIP, clientType);
            } else if (logger.isInfoEnabled()) {
                logger.info("Request completed: {} {} took {}ms, Status: {}, Memory: {} bytes, Type: {}",
                    method, uri, duration, statusCode, memoryUsed, clientType);
            }

            // Log memory warnings
            if (memoryUsed > MEMORY_WARNING_THRESHOLD) {
                logger.warn("High memory usage detected for {} {}: {} bytes used",
                    method, uri, memoryUsed);
            }

            // Log exceptions
            if (ex != null) {
                logger.error("Exception occurred during request {} {}: {}",
                    method, uri, ex.getMessage(), ex);
            }

            // Log detailed debug information
            if (logger.isDebugEnabled()) {
                logger.debug("Detailed metrics - Duration: {}ms, Memory Delta: {} bytes, " +
                    "Request Size: {} bytes, Response Size: {} bytes, Status: {}, Handler: {}",
                    duration, memoryUsed, requestSize != null ? requestSize : 0, responseSize,
                    statusCode, handler != null ? handler.getClass().getSimpleName() : "Unknown");
            }
        }
    }

    private String getClientIP(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        String xRealIP = request.getHeader("X-Real-IP");
        if (xRealIP != null && !xRealIP.isEmpty()) {
            return xRealIP;
        }
        return request.getRemoteAddr();
    }

    private long estimateRequestSize(HttpServletRequest request) {
        long size = 0;
        try {
            // Estimate based on content length if available
            int contentLength = request.getContentLength();
            if (contentLength > 0) {
                size = contentLength;
            }

            // Add headers size estimation
            size += java.util.Collections.list(request.getHeaderNames()).stream()
                .mapToLong(header -> header.length() + request.getHeader(header).length())
                .sum();

            // Add URL and query parameters size
            size += request.getRequestURI().length();
            if (request.getQueryString() != null) {
                size += request.getQueryString().length();
            }
        } catch (Exception e) {
            logger.debug("Could not estimate request size: {}", e.getMessage());
        }
        return size;
    }

    private long estimateResponseSize(HttpServletResponse response) {
        try {
            // Try to get content length from response
            long contentLength = response.getBufferSize();
            if (contentLength > 0) {
                return contentLength;
            }
        } catch (Exception e) {
            logger.debug("Could not estimate response size: {}", e.getMessage());
        }
        return 0;
    }

    private String categorizeClient(String userAgent) {
        if (userAgent == null || userAgent.isEmpty()) {
            return "Unknown";
        }

        String ua = userAgent.toLowerCase();

        // Browser detection
        if (ua.contains("chrome") && !ua.contains("edg")) {
            return "Chrome";
        } else if (ua.contains("firefox")) {
            return "Firefox";
        } else if (ua.contains("safari") && !ua.contains("chrome")) {
            return "Safari";
        } else if (ua.contains("edg")) {
            return "Edge";
        } else if (ua.contains("opera")) {
            return "Opera";
        }

        // Mobile detection
        if (ua.contains("mobile") || ua.contains("android")) {
            return "Mobile";
        }

        // API clients
        if (ua.contains("postman") || ua.contains("insomnia")) {
            return "API-Client";
        }

        // Bot detection
        if (ua.contains("bot") || ua.contains("crawler") || ua.contains("spider")) {
            return "Bot";
        }

        return "Other";
    }
}