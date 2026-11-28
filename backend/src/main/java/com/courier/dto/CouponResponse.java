package com.courier.dto;

import java.time.LocalDateTime;

/**
 * C3. Promo / Coupon Codes
 * Response DTO for coupons sent to frontend
 */
public class CouponResponse {
    private Long couponId;
    private String couponCode;
    private String discountType; // PERCENTAGE or FLAT
    private Double discountValue; // The actual discount amount/percentage
    private Integer maxUsage;
    private Integer usageCount;
    private String description;
    private LocalDateTime expiryDate;
    private Boolean isActive;
    private LocalDateTime createdAt;

    public CouponResponse() {}

    public CouponResponse(Long couponId, String code, String discountType, Double discountValue,
                         Integer usageLimit, Integer usedCount, String description,
                         LocalDateTime validTo, Boolean isActive, LocalDateTime createdAt) {
        this.couponId = couponId;
        this.couponCode = code;
        this.discountType = discountType;
        this.discountValue = discountValue;
        this.maxUsage = usageLimit;
        this.usageCount = usedCount;
        this.description = description;
        this.expiryDate = validTo;
        this.isActive = isActive;
        this.createdAt = createdAt;
    }

    public Long getCouponId() { return couponId; }
    public void setCouponId(Long couponId) { this.couponId = couponId; }
    public String getCouponCode() { return couponCode; }
    public void setCouponCode(String couponCode) { this.couponCode = couponCode; }
    public String getDiscountType() { return discountType; }
    public void setDiscountType(String discountType) { this.discountType = discountType; }
    public Double getDiscountValue() { return discountValue; }
    public void setDiscountValue(Double discountValue) { this.discountValue = discountValue; }
    public Integer getMaxUsage() { return maxUsage; }
    public void setMaxUsage(Integer maxUsage) { this.maxUsage = maxUsage; }
    public Integer getUsageCount() { return usageCount; }
    public void setUsageCount(Integer usageCount) { this.usageCount = usageCount; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDateTime getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDateTime expiryDate) { this.expiryDate = expiryDate; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
