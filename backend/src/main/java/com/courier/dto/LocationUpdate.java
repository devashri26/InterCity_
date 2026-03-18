package com.courier.dto;

public class LocationUpdate {
    private String trackingId;
    private double lat;
    private double lng;
    private String agentName;
    private String status;

    public LocationUpdate() {}

    public LocationUpdate(String trackingId, double lat, double lng, String agentName, String status) {
        this.trackingId = trackingId;
        this.lat = lat;
        this.lng = lng;
        this.agentName = agentName;
        this.status = status;
    }

    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }
    public double getLat() { return lat; }
    public void setLat(double lat) { this.lat = lat; }
    public double getLng() { return lng; }
    public void setLng(double lng) { this.lng = lng; }
    public String getAgentName() { return agentName; }
    public void setAgentName(String agentName) { this.agentName = agentName; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
