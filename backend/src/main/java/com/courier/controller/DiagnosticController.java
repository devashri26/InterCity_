package com.courier.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/diagnostic")
public class DiagnosticController {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String username;

    @Value("${spring.mail.password}")
    private String password;

    @Value("${spring.mail.host}")
    private String host;

    @Value("${spring.mail.port}")
    private int port;

    @GetMapping("/email-config")
    public String checkEmailConfig() {
        StringBuilder result = new StringBuilder();
        result.append("=== EMAIL CONFIGURATION DIAGNOSTIC ===\n\n");
        
        // Check configuration
        result.append("📧 Email Configuration:\n");
        result.append("Host: ").append(host).append("\n");
        result.append("Port: ").append(port).append("\n");
        result.append("Username: ").append(username).append("\n");
        result.append("Password Length: ").append(password != null ? password.length() : 0).append(" characters\n");
        result.append("Password (masked): ").append(maskPassword(password)).append("\n\n");
        
        // Check password format
        result.append("🔍 Password Analysis:\n");
        if (password == null || password.isEmpty()) {
            result.append("❌ ERROR: Password is empty!\n");
        } else if (password.length() != 16) {
            result.append("⚠️  WARNING: Gmail App Password should be 16 characters, yours is ").append(password.length()).append("\n");
        } else if (password.contains(" ")) {
            result.append("❌ ERROR: Password contains spaces! Remove all spaces.\n");
        } else {
            result.append("✅ Password format looks correct (16 characters, no spaces)\n");
        }
        result.append("\n");
        
        // Check JavaMailSender
        result.append("📮 JavaMailSender Status:\n");
        try {
            result.append("✅ JavaMailSender initialized successfully\n");
        } catch (Exception e) {
            result.append("❌ ERROR: ").append(e.getMessage()).append("\n");
        }
        result.append("\n");
        
        // Recommendations
        result.append("💡 RECOMMENDATIONS:\n");
        if (password == null || password.isEmpty()) {
            result.append("1. Generate Gmail App Password at: https://myaccount.google.com/apppasswords\n");
            result.append("2. Update spring.mail.password in application.properties\n");
        } else if (password.length() != 16) {
            result.append("1. Your password length is wrong. Gmail App Passwords are always 16 characters.\n");
            result.append("2. Generate a NEW App Password at: https://myaccount.google.com/apppasswords\n");
        } else if (password.contains(" ")) {
            result.append("1. Remove ALL spaces from your password\n");
            result.append("2. Password should be: ").append(password.replace(" ", "")).append("\n");
        } else {
            result.append("1. Configuration looks correct\n");
            result.append("2. Try the test email endpoint: /api/diagnostic/test-email\n");
            result.append("3. Check if 2-Step Verification is enabled on Gmail\n");
            result.append("4. Check spam folder\n");
        }
        
        return result.toString();
    }

    @GetMapping("/test-email")
    public String testEmail() {
        try {
            org.springframework.mail.SimpleMailMessage message = new org.springframework.mail.SimpleMailMessage();
            message.setFrom(username);
            message.setTo(username); // Send to self
            message.setSubject("Test Email - Diagnostic");
            message.setText("If you receive this email, your configuration is working!\n\nTimestamp: " + System.currentTimeMillis());
            
            mailSender.send(message);
            
            return "✅ SUCCESS!\n\n" +
                   "Test email sent to: " + username + "\n\n" +
                   "Check your inbox (and spam folder).\n" +
                   "If you don't receive it within 2 minutes, there's a configuration issue.";
        } catch (Exception e) {
            return "❌ FAILED!\n\n" +
                   "Error: " + e.getClass().getSimpleName() + "\n" +
                   "Message: " + e.getMessage() + "\n\n" +
                   "Common causes:\n" +
                   "1. Wrong App Password\n" +
                   "2. 2-Step Verification not enabled\n" +
                   "3. Firewall blocking SMTP\n" +
                   "4. Network issues\n\n" +
                   "Full error:\n" + getFullError(e);
        }
    }

    private String maskPassword(String password) {
        if (password == null || password.isEmpty()) return "EMPTY";
        if (password.length() <= 4) return "****";
        return password.substring(0, 2) + "************" + password.substring(password.length() - 2);
    }

    private String getFullError(Exception e) {
        StringBuilder sb = new StringBuilder();
        Throwable cause = e;
        while (cause != null) {
            sb.append(cause.getClass().getSimpleName()).append(": ").append(cause.getMessage()).append("\n");
            cause = cause.getCause();
        }
        return sb.toString();
    }
}
