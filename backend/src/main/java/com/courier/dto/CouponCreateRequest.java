package com.courier.dto;

import java.time.LocalDate;

/**
 * C3. Promo / Coupon Codes
 * Request DTO for creating new coupons from frontend
 */
public class CouponCreateRequest {
    private String couponCode;
    private String discountType; // PERCENTAGE or FLAT
    private Double discountValue;
    private Integer maxUsage;
    private String expiryDate;
    private String description;

    public String getCouponCode() { return couponCode; }
    public void setCouponCode(String couponCode) { this.couponCode = couponCode; }
    public String getDiscountType() { return discountType; }
    public void setDiscountType(String discountType) { this.discountType = discountType; }
    public Double getDiscountValue() { return discountValue; }
    public void setDiscountValue(Double discountValue) { this.discountValue = discountValue; }
    public Integer getMaxUsage() { return maxUsage; }
    public void setMaxUsage(Integer maxUsage) { this.maxUsage = maxUsage; }
    public String getExpiryDate() { return expiryDate; }
    public void setExpiryDate(String expiryDate) { this.expiryDate = expiryDate; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
