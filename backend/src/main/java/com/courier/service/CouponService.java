package com.courier.service;

import com.courier.dto.CouponValidationRequest;
import com.courier.dto.CouponValidationResponse;
import com.courier.dto.CouponCreateRequest;
import com.courier.dto.CouponResponse;
import com.courier.model.Coupon;
import com.courier.repository.CouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * C3. Promo / Coupon Codes
 * Service for managing and validating coupons
 */
@Service
public class CouponService {

    @Autowired private CouponRepository couponRepository;

    /**
     * Validate and calculate discount from a coupon code
     */
    public CouponValidationResponse validateAndApplyCoupon(CouponValidationRequest request) {
        CouponValidationResponse response = new CouponValidationResponse();
        response.setCouponCode(request.getCouponCode());

        // Find coupon by code
        Optional<Coupon> couponOpt = couponRepository.findByCodeAndIsActiveTrue(request.getCouponCode());

        if (!couponOpt.isPresent()) {
            response.setIsValid(false);
            response.setMessage("Coupon code not found or inactive");
            response.setDiscountAmount(0.0);
            response.setFinalAmount(request.getCartValue());
            return response;
        }

        Coupon coupon = couponOpt.get();

        // Check validity dates
        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(coupon.getValidFrom()) || now.isAfter(coupon.getValidTo())) {
            response.setIsValid(false);
            response.setMessage("Coupon has expired or not yet valid");
            response.setDiscountAmount(0.0);
            response.setFinalAmount(request.getCartValue());
            return response;
        }

        // Check usage limit
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            response.setIsValid(false);
            response.setMessage("Coupon usage limit exceeded");
            response.setDiscountAmount(0.0);
            response.setFinalAmount(request.getCartValue());
            return response;
        }

        // Check minimum purchase amount
        if (coupon.getMinPurchaseAmount() != null && request.getCartValue() < coupon.getMinPurchaseAmount()) {
            response.setIsValid(false);
            response.setMessage("Minimum purchase amount of ₹" + coupon.getMinPurchaseAmount() + " required");
            response.setDiscountAmount(0.0);
            response.setFinalAmount(request.getCartValue());
            return response;
        }

        // Calculate discount
        Double discountAmount = calculateDiscount(coupon, request.getCartValue());
        Double finalAmount = request.getCartValue() - discountAmount;

        response.setIsValid(true);
        response.setMessage("Coupon applied successfully");
        response.setDiscountAmount(discountAmount);
        response.setFinalAmount(finalAmount);

        return response;
    }

    /**
     * Calculate discount amount based on coupon
     */
    private Double calculateDiscount(Coupon coupon, Double cartValue) {
        Double percentageDiscount = (cartValue * coupon.getDiscountPercentage()) / 100;
        
        // Cap discount at max allowed
        if (coupon.getMaxDiscountAmount() != null) {
            percentageDiscount = Math.min(percentageDiscount, coupon.getMaxDiscountAmount());
        }

        return percentageDiscount;
    }

    /**
     * Mark coupon as used (called after successful payment)
     */
    public void markCouponAsUsed(String couponCode) {
        Optional<Coupon> couponOpt = couponRepository.findByCode(couponCode);
        if (couponOpt.isPresent()) {
            Coupon coupon = couponOpt.get();
            coupon.setUsedCount(coupon.getUsedCount() + 1);
            couponRepository.save(coupon);
        }
    }

    /**
     * Create a new coupon (admin only)
     */
    public CouponResponse createCoupon(Coupon coupon) {
        Coupon saved = couponRepository.save(coupon);
        return convertToResponse(saved);
    }

    /**
     * Get all coupons
     */
    public List<CouponResponse> getAllCoupons() {
        return couponRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Update an existing coupon
     */
    public CouponResponse updateCoupon(Long couponId, CouponCreateRequest request) {
        Coupon coupon = couponRepository.findById(couponId)
                .orElseThrow(() -> new RuntimeException("Coupon not found"));
        
        coupon.setCode(request.getCouponCode());
        coupon.setDescription(request.getDescription());
        
        // Update discount based on type
        if ("PERCENTAGE".equals(request.getDiscountType())) {
            coupon.setDiscountPercentage(request.getDiscountValue());
            coupon.setMaxDiscountAmount(null);
        } else if ("FLAT".equals(request.getDiscountType())) {
            coupon.setDiscountPercentage(0.0);
            coupon.setMaxDiscountAmount(request.getDiscountValue());
        }
        
        coupon.setUsageLimit(request.getMaxUsage());
        
        // Parse expiry date
        if (request.getExpiryDate() != null && !request.getExpiryDate().isEmpty()) {
            LocalDate expiryDate = LocalDate.parse(request.getExpiryDate());
            coupon.setValidTo(expiryDate.plusDays(1).atStartOfDay());
        }
        
        Coupon updated = couponRepository.save(coupon);
        return convertToResponse(updated);
    }

    /**
     * Delete a coupon
     */
    public void deleteCoupon(Long couponId) {
        Coupon coupon = couponRepository.findById(couponId)
                .orElseThrow(() -> new RuntimeException("Coupon not found"));
        couponRepository.delete(coupon);
    }

    /**
     * Convert Coupon entity to CouponResponse DTO
     */
    private CouponResponse convertToResponse(Coupon coupon) {
        String discountType = "PERCENTAGE";
        Double discountValue = coupon.getDiscountPercentage();
        
        // If maxDiscountAmount is set and discountPercentage is 0, it's a FLAT discount
        if ((coupon.getDiscountPercentage() == null || coupon.getDiscountPercentage() == 0.0) 
            && coupon.getMaxDiscountAmount() != null) {
            discountType = "FLAT";
            discountValue = coupon.getMaxDiscountAmount();
        }

        return new CouponResponse(
                coupon.getCouponId(),
                coupon.getCode(),
                discountType,
                discountValue,
                coupon.getUsageLimit(),
                coupon.getUsedCount(),
                coupon.getDescription(),
                coupon.getValidTo(),
                coupon.getIsActive(),
                coupon.getCreatedAt()
        );
    }
}
