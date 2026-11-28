package com.courier.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * C10. Subscription Plans
 * Monthly plans with fixed number of free or discounted deliveries
 */
@Entity
@Table(name = "subscription_plans")
public class SubscriptionPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long planId;

    private String planName; // e.g., "Basic", "Premium", "Enterprise"
    private String description;
    private Double monthlyPrice;
    private Integer freeDeliveries; // Number of free deliveries per month
    private Double discountPercentage; // Discount on additional deliveries
    private Boolean isActive = true;
    private LocalDateTime createdAt = LocalDateTime.now();

    // Getters and Setters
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
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
