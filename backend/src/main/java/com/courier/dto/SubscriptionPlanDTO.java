package com.courier.dto;

/**
 * C10. Subscription Plans
 * DTO for displaying subscription plans
 */
public class SubscriptionPlanDTO {
    private Long planId;
    private String planName;
    private String description;
    private Double monthlyPrice;
    private Integer freeDeliveries;
    private Double discountPercentage;

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }
    public String getPlanName() { return planName; }
    public void setPlanName(String planName) { this.planName = planName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Double getMonthlyPrice() { return monthlyPrice; }
    public void setMonthlyPrice(Double monthlyPrice) { this.monthlyPrice = monthlyPrice; }
    public Integer getFreeDeliveries() { return freeDeliveries; }
    public void setFreeDeliveries(Integer freeDeliveries) { this.freeDeliveries = freeDeliveries; }
    public Double getDiscountPercentage() { return discountPercentage; }
    public void setDiscountPercentage(Double discountPercentage) { this.discountPercentage = discountPercentage; }
}
