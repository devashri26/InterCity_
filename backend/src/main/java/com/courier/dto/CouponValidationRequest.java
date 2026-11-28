package com.courier.dto;

/**
 * C3. Promo / Coupon Codes
 * Request for validating and applying a coupon code
 */
public class CouponValidationRequest {
    private String couponCode;
    private Double cartValue; // Total booking amount before discount

    public String getCouponCode() { return couponCode; }
    public void setCouponCode(String couponCode) { this.couponCode = couponCode; }
    public Double getCartValue() { return cartValue; }
    public void setCartValue(Double cartValue) { this.cartValue = cartValue; }
}
