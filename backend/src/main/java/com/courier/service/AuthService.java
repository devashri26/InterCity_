package com.courier.service;

import com.courier.config.JwtUtil;
import com.courier.dto.AuthResponse;
import com.courier.dto.LoginRequest;
import com.courier.dto.RegisterRequest;
import com.courier.dto.ForgotPasswordRequest;
import com.courier.dto.ResetPasswordRequest;
import com.courier.model.User;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
public class AuthService {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private EmailService emailService;

    @Value("${password.reset.token.expiration:3600000}")
    private long tokenExpiration;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        User user = new User();
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setPhone(req.getPhone());
        if (req.getRole() != null) {
            user.setRole(User.Role.valueOf(req.getRole().toUpperCase()));
        }
        userRepository.save(user);
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name(), user.getName(), user.getUserId(), user.getEmail());
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name(), user.getName(), user.getUserId(), user.getEmail());
    }

    public void forgotPassword(ForgotPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Email not found"));

        String resetToken = UUID.randomUUID().toString();
        long expiryTime = System.currentTimeMillis() + tokenExpiration;

        user.setResetToken(resetToken);
        user.setResetTokenExpiry(expiryTime);
        userRepository.save(user);

        String resetLink = frontendUrl + "/reset-password?token=" + resetToken + "&email=" + req.getEmail();
        emailService.sendPasswordResetEmail(req.getEmail(), resetToken, resetLink);
    }

    public void resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getResetToken() == null || !user.getResetToken().equals(req.getToken())) {
            throw new RuntimeException("Invalid reset token");
        }

        if (user.getResetTokenExpiry() == null || System.currentTimeMillis() > user.getResetTokenExpiry()) {
            throw new RuntimeException("Reset token has expired");
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    public void forgotPassword(ForgotPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Email not found"));

        String resetToken = UUID.randomUUID().toString();
        long expiryTime = System.currentTimeMillis() + tokenExpiration;

        user.setResetToken(resetToken);
        user.setResetTokenExpiry(expiryTime);
        userRepository.save(user);

        String resetLink = frontendUrl + "/reset-password?token=" + resetToken + "&email=" + req.getEmail();
        
        try {
            emailService.sendPasswordResetEmail(req.getEmail(), resetToken, resetLink);
        } catch (Exception e) {
            // Log the error but don't fail the request
            System.err.println("Failed to send email: " + e.getMessage());
            // For development: Print the reset link to console
            System.out.println("===========================================");
            System.out.println("PASSWORD RESET LINK (Copy this to browser):");
            System.out.println(resetLink);
            System.out.println("===========================================");
        }
    }

    public void resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getResetToken() == null || !user.getResetToken().equals(req.getToken())) {
            throw new RuntimeException("Invalid reset token");
        }

        if (user.getResetTokenExpiry() == null || System.currentTimeMillis() > user.getResetTokenExpiry()) {
            throw new RuntimeException("Reset token has expired");
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    public void testEmailConfiguration() {
        String testEmail = "preetik2172@gmail.com";
        String resetLink = frontendUrl + "/reset-password?token=TEST-TOKEN&email=" + testEmail;
        emailService.sendPasswordResetEmail(testEmail, "TEST-TOKEN", resetLink);
    }
}
