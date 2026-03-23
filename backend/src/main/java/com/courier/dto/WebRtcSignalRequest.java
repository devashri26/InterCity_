package com.courier.dto;

public class WebRtcSignalRequest {
    private String trackingId;
    /** OFFER, ANSWER, ICE, HANGUP */
    private String type;
    /** SDP text or JSON for ICE candidate */
    private String payload;

    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getPayload() { return payload; }
    public void setPayload(String payload) { this.payload = payload; }
}
