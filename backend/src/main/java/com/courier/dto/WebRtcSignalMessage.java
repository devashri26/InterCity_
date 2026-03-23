package com.courier.dto;

public class WebRtcSignalMessage {
    private String fromEmail;
    private String type;
    private String payload;

    public WebRtcSignalMessage() {}

    public WebRtcSignalMessage(String fromEmail, String type, String payload) {
        this.fromEmail = fromEmail;
        this.type = type;
        this.payload = payload;
    }

    public String getFromEmail() { return fromEmail; }
    public void setFromEmail(String fromEmail) { this.fromEmail = fromEmail; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getPayload() { return payload; }
    public void setPayload(String payload) { this.payload = payload; }
}
