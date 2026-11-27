package com.courier.dto;

public class AgentRecommendationDTO {
    private Long userId;
    private String name;
    private String email;
    private String phone;
    private String vehicleType;
    private String agentZone;
    private double rating;
    private int activeDeliveries;
    private double distanceKm;
    private int matchScore; // 0 - 100
    private String matchReason;

    public AgentRecommendationDTO() {}

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }

    public String getAgentZone() { return agentZone; }
    public void setAgentZone(String agentZone) { this.agentZone = agentZone; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }

    public int getActiveDeliveries() { return activeDeliveries; }
    public void setActiveDeliveries(int activeDeliveries) { this.activeDeliveries = activeDeliveries; }

    public double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }

    public int getMatchScore() { return matchScore; }
    public void setMatchScore(int matchScore) { this.matchScore = matchScore; }

    public String getMatchReason() { return matchReason; }
    public void setMatchReason(String matchReason) { this.matchReason = matchReason; }
}
