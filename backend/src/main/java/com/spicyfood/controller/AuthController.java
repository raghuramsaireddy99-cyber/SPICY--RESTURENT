package com.spicyfood.controller;

import com.spicyfood.dto.ApiDtos.*;
import com.spicyfood.entity.Enums;
import com.spicyfood.entity.Role;
import com.spicyfood.entity.User;
import com.spicyfood.exception.BadRequestException;
import com.spicyfood.repository.RoleRepository;
import com.spicyfood.repository.UserRepository;
import com.spicyfood.security.JwtTokenProvider;
import com.spicyfood.service.EmailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authManager;
    private final JwtTokenProvider jwtProvider;
    private final EmailService emailService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        if (!req.password().equals(req.confirmPassword())) {
            throw new BadRequestException("Passwords do not match");
        }
        if (userRepository.existsByEmail(req.email())) {
            throw new BadRequestException("Email is already registered");
        }
        if (userRepository.existsByMobileNumber(req.mobileNumber())) {
            throw new BadRequestException("Mobile number is already registered");
        }

        Role customerRole = roleRepository.findByName(Enums.RoleName.ROLE_CUSTOMER)
                .orElseThrow(() -> new BadRequestException("Customer role not seeded"));

        User user = userRepository.save(User.builder()
                .fullName(req.fullName())
                .email(req.email())
                .mobileNumber(req.mobileNumber())
                .password(passwordEncoder.encode(req.password()))
                .address(req.address())
                .active(true)
                .roles(Set.of(customerRole))
                .build());

        emailService.sendEmail(user.getEmail(), "Welcome to SPICY FOOD!",
                "Hi " + user.getFullName() + ", thank you for joining SPICY FOOD. Use code SPICY25 for 25% off!");

        String accessToken = jwtProvider.generateAccessTokenForEmail(user.getEmail(), "ROLE_CUSTOMER");
        String refreshToken = jwtProvider.generateRefreshToken(user.getEmail());

        return ResponseEntity.ok(new AuthResponse(accessToken, refreshToken, toDto(user)));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        Authentication auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.identifier(), req.password()));

        User user = userRepository.findByEmailOrMobileNumber(req.identifier(), req.identifier())
                .orElseThrow(() -> new BadRequestException("User not found"));

        String accessToken = jwtProvider.generateAccessToken(auth);
        String refreshToken = jwtProvider.generateRefreshToken(user.getEmail());

        return ResponseEntity.ok(new AuthResponse(accessToken, refreshToken, toDto(user)));
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, String>> refresh(@Valid @RequestBody RefreshRequest req) {
        if (!jwtProvider.validateToken(req.refreshToken())) {
            throw new BadRequestException("Invalid or expired refresh token");
        }
        String email = jwtProvider.getUsername(req.refreshToken());
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("User not found"));
        String roles = user.getRoles().stream()
                .map(r -> r.getName().name())
                .reduce((a, b) -> a + "," + b)
                .orElse("ROLE_CUSTOMER");
        return ResponseEntity.ok(Map.of(
                "accessToken", jwtProvider.generateAccessTokenForEmail(email, roles),
                "refreshToken", jwtProvider.generateRefreshToken(email)
        ));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        emailService.sendEmail(req.email(), "SPICY FOOD Password Reset",
                "Click the link in your account portal to securely reset your password.");
        return ResponseEntity.ok(Map.of("message", "Password reset instructions sent if account exists"));
    }

    private UserDto toDto(User u) {
        boolean isAdmin = u.getRoles().stream().anyMatch(r -> r.getName() == Enums.RoleName.ROLE_ADMIN);
        return new UserDto(u.getId(), u.getFullName(), u.getEmail(), u.getMobileNumber(),
                u.getAddress(), isAdmin ? "ADMIN" : "CUSTOMER", u.getActive());
    }
}
