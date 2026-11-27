package com.courier.dto;

public class FareEstimateResponse {
    private double basePrice;
    private double weightCost;
    private double distanceCost;
    private double surgeMultiplier;
    private double surgeAmount;
    private double urgencyCost;
    private double fragileCost;
    private double totalPrice;
    private boolean isPeakHour;
    private String peakReason;
    private String deliverySpeed;

    public FareEstimateResponse() {}

    public double getBasePrice() { return basePrice; }
    public void setBasePrice(double basePrice) { this.basePrice = basePrice; }

    public double getWeightCost() { return weightCost; }
    public void setWeightCost(double weightCost) { this.weightCost = weightCost; }

    public double getDistanceCost() { return distanceCost; }
    public void setDistanceCost(double distanceCost) { this.distanceCost = distanceCost; }

    public double getSurgeMultiplier() { return surgeMultiplier; }
    public void setSurgeMultiplier(double surgeMultiplier) { this.surgeMultiplier = surgeMultiplier; }

    public double getSurgeAmount() { return surgeAmount; }
    public void setSurgeAmount(double surgeAmount) { this.surgeAmount = surgeAmount; }

    public double getUrgencyCost() { return urgencyCost; }
    public void setUrgencyCost(double urgencyCost) { this.urgencyCost = urgencyCost; }

    public double getFragileCost() { return fragileCost; }
    public void setFragileCost(double fragileCost) { this.fragileCost = fragileCost; }

    public double getTotalPrice() { return totalPrice; }
    public void setTotalPrice(double totalPrice) { this.totalPrice = totalPrice; }

    public boolean isPeakHour() { return isPeakHour; }
    public void setPeakHour(boolean peakHour) { isPeakHour = peakHour; }

    public String getPeakReason() { return peakReason; }
    public void setPeakReason(String peakReason) { this.peakReason = peakReason; }

    public String getDeliverySpeed() { return deliverySpeed; }
    public void setDeliverySpeed(String deliverySpeed) { this.deliverySpeed = deliverySpeed; }
}
