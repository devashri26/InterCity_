package com.courier.service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class WhatsAppService {

    @Value("${twilio.account.sid:}")
    private String accountSid;

    @Value("${twilio.auth.token:}")
    private String authToken;

    @Value("${twilio.whatsapp.from:whatsapp:+14155238886}")
    private String fromNumber;

    @PostConstruct
    public void init() {
        if (accountSid != null && !accountSid.isEmpty() && authToken != null && !authToken.isEmpty()) {
            Twilio.init(accountSid, authToken);
            System.out.println("[WhatsAppService] Twilio initialized successfully");
        } else {
            System.out.println("[WhatsAppService] Twilio credentials not configured, WhatsApp notifications disabled");
        }
    }

    public void sendMessage(String toPhone, String messageBody) {
        if (accountSid == null || accountSid.isEmpty()) {
            System.out.println("[WhatsAppService] Skipping WhatsApp - credentials not set. To: " + toPhone);
            return;
        }
        if (toPhone == null || toPhone.trim().isEmpty()) {
            System.out.println("[WhatsAppService] Skipping WhatsApp - phone number is empty");
            return;
        }
        try {
            String formattedPhone = toPhone.startsWith("+") ? toPhone : "+91" + toPhone;
            Message message = Message.creator(
                    new PhoneNumber("whatsapp:" + formattedPhone),
                    new PhoneNumber(fromNumber),
                    messageBody
            ).create();
            System.out.println("[WhatsAppService] Message sent SID: " + message.getSid());
        } catch (Exception e) {
            System.err.println("[WhatsAppService] Failed to send WhatsApp to " + toPhone + ": " + e.getMessage());
        }
    }

    public void sendStatusUpdate(String trackingId, String receiverName, String senderPhone,
                                  String receiverPhone, String status, String location) {
        String emoji = getStatusEmoji(status);
        String statusLabel = getStatusLabel(status);

        String senderMsg = emoji + " *Inter-City Courier Update*\n\n" +
                "Tracking ID: *" + trackingId + "*\n" +
                "Status: *" + statusLabel + "*\n" +
                "Location: " + location + "\n\n" +
                "Track your parcel at: https://itercity.vercel.app";

        String receiverMsg = emoji + " *Inter-City Courier Update*\n\n" +
                "A parcel for *" + receiverName + "* is now *" + statusLabel + "*\n" +
                "Tracking ID: *" + trackingId + "*\n" +
                "Location: " + location + "\n\n" +
                "Track at: https://itercity.vercel.app";

        sendMessage(senderPhone, senderMsg);
        sendMessage(receiverPhone, receiverMsg);
    }

    public void sendOtpMessage(String receiverPhone, String receiverName, String trackingId, String otp) {
        String msg = "🔐 *Delivery OTP*\n\n" +
                "Hello *" + receiverName + "*,\n" +
                "Your parcel (Tracking ID: *" + trackingId + "*) is out for delivery.\n\n" +
                "Your OTP: *" + otp + "*\n\n" +
                "Share this OTP with the delivery agent to confirm delivery.";
        sendMessage(receiverPhone, msg);
    }

    private String getStatusEmoji(String status) {
        return switch (status.toUpperCase()) {
            case "BOOKED" -> "📦";
            case "PICKED_UP" -> "🚚";
            case "IN_TRANSIT" -> "🛣️";
            case "OUT_FOR_DELIVERY" -> "🏠";
            case "DELIVERED" -> "✅";
            default -> "📬";
        };
    }

    private String getStatusLabel(String status) {
        return switch (status.toUpperCase()) {
            case "BOOKED" -> "Booked";
            case "PICKED_UP" -> "Picked Up";
            case "IN_TRANSIT" -> "In Transit";
            case "OUT_FOR_DELIVERY" -> "Out for Delivery";
            case "DELIVERED" -> "Delivered";
            default -> status;
        };
    }
}
