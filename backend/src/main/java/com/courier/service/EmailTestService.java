package com.courier.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailTestService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendTestEmail(String to) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("preetik2172@gmail.com");
            message.setTo(to);
            message.setSubject("Test Email - Inter-City Courier");
            message.setText("This is a test email. If you receive this, your email configuration is working correctly!");
            
            mailSender.send(message);
            System.out.println("✓ Test email sent successfully to: " + to);
        } catch (Exception e) {
            System.err.println("✗ Failed to send test email: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
