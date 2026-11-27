package com.courier.dto;

public class EtaPredictionResponse {
    private String trackingId;
    private int predictedMinutes;
    private String estimatedArrival;
    private String confidence; // HIGH, MEDIUM, LOW
    private String trafficCondition;
    private String weatherAdvisory;
    private String aiInsights;
    private boolean isAiGenerated;

    public EtaPredictionResponse() {}

    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }

    public int getPredictedMinutes() { return predictedMinutes; }
    public void setPredictedMinutes(int predictedMinutes) { this.predictedMinutes = predictedMinutes; }

    public String getEstimatedArrival() { return estimatedArrival; }
    public void setEstimatedArrival(String estimatedArrival) { this.estimatedArrival = estimatedArrival; }

    public String getConfidence() { return confidence; }
    public void setConfidence(String confidence) { this.confidence = confidence; }

    public String getTrafficCondition() { return trafficCondition; }
    public void setTrafficCondition(String trafficCondition) { this.trafficCondition = trafficCondition; }

    public String getWeatherAdvisory() { return weatherAdvisory; }
    public void setWeatherAdvisory(String weatherAdvisory) { this.weatherAdvisory = weatherAdvisory; }

    public String getAiInsights() { return aiInsights; }
    public void setAiInsights(String aiInsights) { this.aiInsights = aiInsights; }

    public boolean isAiGenerated() { return isAiGenerated; }
    public void setAiGenerated(boolean aiGenerated) { isAiGenerated = aiGenerated; }
}
