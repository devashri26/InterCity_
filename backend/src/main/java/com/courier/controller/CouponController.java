package com.courier.controller;

import com.courier.dto.CouponValidationRequest;
import com.courier.dto.CouponValidationResponse;
import com.courier.dto.CouponCreateRequest;
import com.courier.dto.CouponResponse;
import com.courier.model.Coupon;
import com.courier.service.CouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * C3. Promo / Coupon Codes
 * API endpoints for managing and validating coupons
 */
@RestController
@RequestMapping("/api/coupons")
@CrossOrigin(origins = "*")
public class CouponController {

    @Autowired private CouponService couponService;

    /**
     * Validate and apply a coupon code
     */
    @PostMapping("/validate")
    public ResponseEntity<CouponValidationResponse> validateCoupon(@RequestBody CouponValidationRequest request) {
        CouponValidationResponse response = couponService.validateAndApplyCoupon(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Create a new coupon (admin only)
     */
    @PostMapping("/create")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CouponResponse> createCoupon(@RequestBody CouponCreateRequest request) {
        Coupon coupon = new Coupon();
        coupon.setCode(request.getCouponCode());
        coupon.setDescription(request.getDescription());
        
        // Set discount based on type
        if ("PERCENTAGE".equals(request.getDiscountType())) {
            coupon.setDiscountPercentage(request.getDiscountValue());
            coupon.setMaxDiscountAmount(null);
        } else if ("FLAT".equals(request.getDiscountType())) {
            coupon.setDiscountPercentage(0.0);
            coupon.setMaxDiscountAmount(request.getDiscountValue());
        }
        
        coupon.setUsageLimit(request.getMaxUsage());
        coupon.setUsedCount(0);
        coupon.setIsActive(true);
        coupon.setValidFrom(LocalDateTime.now());
        
        // Parse expiry date
        if (request.getExpiryDate() != null && !request.getExpiryDate().isEmpty()) {
            LocalDate expiryDate = LocalDate.parse(request.getExpiryDate());
            coupon.setValidTo(expiryDate.plusDays(1).atStartOfDay());
        } else {
            coupon.setValidTo(LocalDateTime.now().plusYears(1));
        }
        
        CouponResponse created = couponService.createCoupon(coupon);
        return ResponseEntity.ok(created);
    }

    /**
     * Update an existing coupon (admin only)
     */
    @PutMapping("/{couponId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CouponResponse> updateCoupon(@PathVariable Long couponId, 
                                                        @RequestBody CouponCreateRequest request) {
        CouponResponse updated = couponService.updateCoupon(couponId, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete a coupon (admin only)
     */
    @DeleteMapping("/{couponId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteCoupon(@PathVariable Long couponId) {
        couponService.deleteCoupon(couponId);
        return ResponseEntity.ok("Coupon deleted successfully");
    }

    /**
     * Get all coupons (admin only)
     */
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CouponResponse>> getAllCoupons() {
        List<CouponResponse> coupons = couponService.getAllCoupons();
        return ResponseEntity.ok(coupons);
    }
}
