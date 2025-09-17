package com.chilltogether.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.lang.NonNull;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * Rate limiting configuration to prevent abuse and DoS attacks
 */
@Configuration
public class RateLimitConfig {

    @Value("${security.rate-limit.per-minute:10000}")
    private int requestsPerMinute;

    @Bean
    public RateLimitFilter rateLimitFilter() {
        return new RateLimitFilter(requestsPerMinute);
    }

    public static class RateLimitFilter extends OncePerRequestFilter {
        
        private final int maxRequestsPerMinute;
        private final ConcurrentHashMap<String, AtomicInteger> requestCounts = new ConcurrentHashMap<>();
        private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);

        public RateLimitFilter(int maxRequestsPerMinute) {
            this.maxRequestsPerMinute = maxRequestsPerMinute;
            
            // Reset counters every minute
            scheduler.scheduleAtFixedRate(() -> {
                requestCounts.clear();
            }, 1, 1, TimeUnit.MINUTES);
        }

        @Override
        protected void doFilterInternal(@NonNull HttpServletRequest request, 
                                      @NonNull HttpServletResponse response, 
                                      @NonNull FilterChain filterChain) throws ServletException, IOException {
            
            String clientId = getClientIdentifier(request);
            
            // Skip rate limiting for health checks, static resources, and CORS preflight requests
            String requestURI = request.getRequestURI();
            String method = request.getMethod();
            if (requestURI.contains("/health") ||
                requestURI.contains("/actuator") ||
                requestURI.contains("/static/") ||
                requestURI.contains("/ws") ||
                "OPTIONS".equals(method)) {  // Skip CORS preflight requests
                filterChain.doFilter(request, response);
                return;
            }

            AtomicInteger count = requestCounts.computeIfAbsent(clientId, k -> new AtomicInteger(0));
            int currentCount = count.incrementAndGet();

            if (currentCount > maxRequestsPerMinute) {
                response.setStatus(429); // 429 Too Many Requests
                response.setHeader("Retry-After", "60");
                response.setContentType("application/json");
                response.getWriter().write(
                    "{\"error\":\"Rate limit exceeded\",\"message\":\"Too many requests. Please try again later.\"}"
                );
                return;
            }

            // Add rate limit headers
            response.setHeader("X-RateLimit-Limit", String.valueOf(maxRequestsPerMinute));
            response.setHeader("X-RateLimit-Remaining", String.valueOf(maxRequestsPerMinute - currentCount));
            response.setHeader("X-RateLimit-Reset", String.valueOf(System.currentTimeMillis() + 60000));

            filterChain.doFilter(request, response);
        }

        private String getClientIdentifier(HttpServletRequest request) {
            // Try to get user ID from JWT if available
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                try {
                    // Extract user ID from JWT for authenticated requests
                    // This would require JWT parsing, for now use IP + User-Agent
                    return request.getRemoteAddr() + ":" + authHeader.hashCode();
                } catch (Exception e) {
                    // Fall back to IP-based rate limiting
                }
            }
            
            // Use IP address + User-Agent for anonymous requests
            String userAgent = request.getHeader("User-Agent");
            return request.getRemoteAddr() + ":" + (userAgent != null ? userAgent.hashCode() : "unknown");
        }
    }
}
