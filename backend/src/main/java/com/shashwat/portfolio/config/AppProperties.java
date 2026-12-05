package com.shashwat.portfolio.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "app")
public record AppProperties(Admin admin, Jwt jwt, List<String> corsOrigins) {
    public record Admin(String username, String password) {}
    public record Jwt(String secret, long expirationMinutes) {}
}
