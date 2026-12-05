package com.shashwat.portfolio.controller;

import com.shashwat.portfolio.config.AppProperties;
import com.shashwat.portfolio.dto.AuthDtos.LoginRequest;
import com.shashwat.portfolio.dto.AuthDtos.LoginResponse;
import com.shashwat.portfolio.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AppProperties props;
    private final JwtService jwtService;

    public AuthController(AppProperties props, JwtService jwtService) {
        this.props = props;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        boolean userOk = constantTimeEquals(req.username(), props.admin().username());
        boolean passOk = constantTimeEquals(req.password(), props.admin().password());
        if (!(userOk & passOk)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Invalid username or password"));
        }
        return ResponseEntity.ok(new LoginResponse(jwtService.issue(req.username()), req.username(), jwtService.expirationSeconds()));
    }

    private static boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }
}
