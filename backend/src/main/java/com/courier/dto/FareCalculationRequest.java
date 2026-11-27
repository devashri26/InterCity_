package com.courier.dto;

public class FareCalculationRequest {
    private Double weight;
    private Double distance;
    private String parcelType;
    private String deliverySpeed; // STANDARD, EXPRESS, SAME_DAY
    private Boolean isFragile;

    public FareCalculationRequest() {}

    public FareCalculationRequest(Double weight, Double distance, String parcelType, String deliverySpeed, Boolean isFragile) {
        this.weight = weight;
        this.distance = distance;
        this.parcelType = parcelType;
        this.deliverySpeed = deliverySpeed;
        this.isFragile = isFragile;
    }

    public Double getWeight() { return weight; }
    public void setWeight(Double weight) { this.weight = weight; }

    public Double getDistance() { return distance; }
    public void setDistance(Double distance) { this.distance = distance; }

    public String getParcelType() { return parcelType; }
    public void setParcelType(String parcelType) { this.parcelType = parcelType; }

    public String getDeliverySpeed() { return deliverySpeed; }
    public void setDeliverySpeed(String deliverySpeed) { this.deliverySpeed = deliverySpeed; }

    public Boolean getIsFragile() { return isFragile; }
    public void setIsFragile(Boolean isFragile) { this.isFragile = isFragile; }
}
