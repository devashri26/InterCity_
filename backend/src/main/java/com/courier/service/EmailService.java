package com.courier.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendPasswordResetEmail(String email, String resetToken, String resetLink) {
        System.out.println("========================================");
        System.out.println("📧 Attempting to send email...");
        System.out.println("To: " + email);
        System.out.println("From: " + fromEmail);
        System.out.println("Reset Link: " + resetLink);
        System.out.println("========================================");
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Password Reset Request - Inter-City Courier");
            message.setText("Hello,\n\n" +
                    "You requested to reset your password. Click the link below to reset it:\n\n" +
                    resetLink + "\n\n" +
                    "Or copy and paste this link in your browser:\n" +
                    resetLink + "\n\n" +
                    "This link will expire in 1 hour.\n\n" +
                    "If you didn't request this, please ignore this email.\n\n" +
                    "Best regards,\n" +
                    "Inter-City Courier Team");
            
            System.out.println("📤 Sending email via SMTP...");
            mailSender.send(message);
            System.out.println("✅ SUCCESS! Email sent to: " + email);
            System.out.println("========================================");
        } catch (Exception e) {
            System.err.println("========================================");
            System.err.println("❌ FAILED to send email!");
            System.err.println("Error: " + e.getClass().getName());
            System.err.println("Message: " + e.getMessage());
            System.err.println("========================================");
            e.printStackTrace();
            
            // Print the reset link anyway so user can use it
            System.out.println("\n⚠️  EMAIL FAILED - USE THIS LINK INSTEAD:");
            System.out.println("==========================================");
            System.out.println(resetLink);
            System.out.println("==========================================\n");
            
            throw new RuntimeException("Failed to send email: " + e.getMessage());
        }
    }

    public void sendOtpEmail(String email, String otp, String trackingId) {
        System.out.println("========================================");
        System.out.println("📧 Sending OTP email...");
        System.out.println("To: " + email);
        System.out.println("OTP: " + otp);
        System.out.println("Tracking ID: " + trackingId);
        System.out.println("========================================");

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Delivery OTP - " + trackingId);
            message.setText("Hello,\n\n" +
                    "Your parcel with tracking ID " + trackingId + " is ready for delivery.\n\n" +
                    "Your delivery OTP is: " + otp + "\n\n" +
                    "Please share this OTP with the delivery agent to confirm delivery.\n\n" +
                    "If you did not request this delivery, please contact our support team.\n\n" +
                    "Best regards,\n" +
                    "Inter-City Courier Team");

            System.out.println("📤 Sending OTP email via SMTP...");
            mailSender.send(message);
            System.out.println("✅ SUCCESS! OTP email sent to: " + email);
            System.out.println("========================================");
        } catch (Exception e) {
            System.err.println("========================================");
            System.err.println("❌ FAILED to send OTP email!");
            System.err.println("Error: " + e.getClass().getName());
            System.err.println("Message: " + e.getMessage());
            System.err.println("========================================");
            e.printStackTrace();

            throw new RuntimeException("Failed to send OTP email: " + e.getMessage());
        }
    }

    // C15. Booking Acceptance Timeout & Cancellation Emails
    
    public void sendBookingAcceptedEmail(String email, String trackingId, String agentName, String agentPhone) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Delivery Agent Accepted Your Booking - " + trackingId);
            message.setText("Hello,\n\n" +
                    "Great news! A delivery agent has accepted your booking.\n\n" +
                    "Tracking ID: " + trackingId + "\n" +
                    "Agent Name: " + agentName + "\n" +
                    "Agent Phone: " + agentPhone + "\n\n" +
                    "Your agent will arrive at your pickup location shortly.\n" +
                    "Please have your parcel ready for pickup.\n\n" +
                    "Best regards,\n" +
                    "Inter-City Courier Team");
            
            mailSender.send(message);
            System.out.println("✅ Booking accepted email sent to: " + email);
        } catch (Exception e) {
            System.err.println("❌ Failed to send booking accepted email: " + e.getMessage());
        }
    }

    public void sendBookingExpiredEmail(String email, String trackingId, Double amount) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Your Booking Request Expired - " + trackingId);
            message.setText("Hello,\n\n" +
                    "Unfortunately, no delivery agent was available to accept your booking within 5 minutes.\n\n" +
                    "Tracking ID: " + trackingId + "\n" +
                    "Booking Amount: ₹" + String.format("%.2f", amount) + "\n\n" +
                    "Your full payment has been refunded to your original payment method.\n" +
                    "Refunds typically appear within 24-48 hours.\n\n" +
                    "Please retry your booking to find an available agent.\n\n" +
                    "Best regards,\n" +
                    "Inter-City Courier Team");
            
            mailSender.send(message);
            System.out.println("✅ Booking expired email sent to: " + email);
        } catch (Exception e) {
            System.err.println("❌ Failed to send booking expired email: " + e.getMessage());
        }
    }

    public void sendCancellationConfirmationEmail(String email, String trackingId, 
                                                   Double cancellationFee, Double refundAmount, String refundStatus) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Booking Cancelled - " + trackingId);
            message.setText("Hello,\n\n" +
                    "Your booking has been successfully cancelled.\n\n" +
                    "Tracking ID: " + trackingId + "\n" +
                    "Cancellation Fee: ₹" + String.format("%.2f", cancellationFee) + "\n" +
                    "Refund Amount: ₹" + String.format("%.2f", refundAmount) + "\n" +
                    "Refund Status: " + (refundStatus != null ? refundStatus : "N/A") + "\n\n" +
                    "If your refund shows as 'REFUND_INITIATED', it will be processed within 24-48 hours.\n\n" +
                    "If you have any questions, please contact our support team.\n\n" +
                    "Best regards,\n" +
                    "Inter-City Courier Team");
            
            mailSender.send(message);
            System.out.println("✅ Cancellation confirmation email sent to: " + email);
        } catch (Exception e) {
            System.err.println("❌ Failed to send cancellation email: " + e.getMessage());
        }
    }

    public void sendRefundInitiatedEmail(String email, String trackingId, Double refundAmount, String refundId) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Refund Initiated - " + trackingId);
            message.setText("Hello,\n\n" +
                    "A refund has been initiated for your booking.\n\n" +
                    "Tracking ID: " + trackingId + "\n" +
                    "Refund Amount: ₹" + String.format("%.2f", refundAmount) + "\n" +
                    "Refund ID: " + refundId + "\n" +
                    "Status: REFUND_INITIATED\n\n" +
                    "Your refund will be processed and should appear in your account within 24-48 hours.\n" +
                    "Please do not submit multiple refund requests.\n\n" +
                    "Best regards,\n" +
                    "Inter-City Courier Team");
            
            mailSender.send(message);
            System.out.println("✅ Refund initiated email sent to: " + email);
        } catch (Exception e) {
            System.err.println("❌ Failed to send refund email: " + e.getMessage());
        }
    }
}
