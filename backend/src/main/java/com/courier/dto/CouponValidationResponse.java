package com.courier.dto;

/**
 * C3. Promo / Coupon Codes
 * Response after coupon validation
 */
public class CouponValidationResponse {
    private Boolean isValid;
    private String message;
    private Double discountAmount;
    private Double finalAmount;
    private String couponCode;

    public Boolean getIsValid() { return isValid; }
    public void setIsValid(Boolean isValid) { this.isValid = isValid; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Double getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(Double discountAmount) { this.discountAmount = discountAmount; }
    public Double getFinalAmount() { return finalAmount; }
    public void setFinalAmount(Double finalAmount) { this.finalAmount = finalAmount; }
    public String getCouponCode() { return couponCode; }
    public void setCouponCode(String couponCode) { this.couponCode = couponCode; }
}
