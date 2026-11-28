package com.courier.service;

import com.courier.model.User;
import com.courier.model.UserSubscription;
import com.courier.model.SubscriptionPlan;
import com.courier.repository.UserSubscriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Enhanced Pricing Service with support for:
 * - C2: Scheduled Pickup
 * - C3: Coupon codes (discount integration)
 * - C7: Insurance add-on
 * - C8: Volumetric weight
 * - C10: Subscription benefits
 * - C14: Delivery preferences surcharge
 */
@Service
public class PricingService {

    @Autowired private UserSubscriptionRepository userSubscriptionRepository;

    private static final Double BASE_PRICE_1KG = 50.0;
    private static final Double BASE_PRICE_5KG = 100.0;
    private static final Double BASE_PRICE_10KG = 200.0;
    private static final Double PRICE_PER_EXTRA_KG = 20.0;

    // Insurance rates: 0.5% of declared value
    private static final Double INSURANCE_RATE = 0.005;

    // Volumetric weight divisor (standard 5000 for express shipping)
    private static final Double VOLUMETRIC_DIVISOR = 5000.0;

    /**
     * Calculate base price based on weight
     */
    public Double calculateBasePrice(Double weight) {
        if (weight <= 1.0) {
            return BASE_PRICE_1KG;
        } else if (weight <= 5.0) {
            return BASE_PRICE_5KG;
        } else if (weight <= 10.0) {
            return BASE_PRICE_10KG;
        } else {
            Double extraKg = weight - 10.0;
            return BASE_PRICE_10KG + (extraKg * PRICE_PER_EXTRA_KG);
        }
    }

    /**
     * C8. Calculate volumetric weight from dimensions
     * Formula: (Length × Width × Height) / Divisor
     */
    public Double calculateVolumetricWeight(Double length, Double width, Double height) {
        if (length == null || width == null || height == null) {
            return null;
        }
        return (length * width * height) / VOLUMETRIC_DIVISOR;
    }

    /**
     * C8. Get chargeable weight (max of actual and volumetric)
     */
    public Double getChargeableWeight(Double actualWeight, Double volumetricWeight) {
        if (volumetricWeight == null) {
            return actualWeight;
        }
        return Math.max(actualWeight, volumetricWeight);
    }

    /**
     * C7. Calculate insurance charge based on declared value
     */
    public Double calculateInsuranceCharge(Double declaredValue) {
        if (declaredValue == null || declaredValue <= 0) {
            return 0.0;
        }
        return declaredValue * INSURANCE_RATE;
    }

    /**
     * C14. Apply delivery preference surcharge
     */
    public Double applyDeliveryPreferenceSurcharge(Double basePrice, String deliveryPreferences) {
        if (deliveryPreferences == null || deliveryPreferences.isEmpty()) {
            return basePrice;
        }

        Double surcharge = 0.0;
        String[] preferences = deliveryPreferences.split(",");

        for (String pref : preferences) {
            pref = pref.trim();
            switch (pref) {
                case "CALL_BEFORE":
                    surcharge += 10.0;
                    break;
                case "RING_TWICE":
                    surcharge += 5.0;
                    break;
                case "LEAVE_AT_DOOR":
                    surcharge += 0.0; // No extra charge
                    break;
                case "HAND_TO_PERSON":
                    surcharge += 15.0;
                    break;
                default:
                    break;
            }
        }

        return basePrice + surcharge;
    }

    /**
     * C2. Apply surcharge for scheduled pickup
     */
    public Double applyScheduledPickupSurcharge(Double basePrice, LocalDateTime scheduledPickupAt) {
        if (scheduledPickupAt == null) {
            return basePrice;
        }

        LocalDateTime now = LocalDateTime.now();
        if (scheduledPickupAt.isAfter(now.plusHours(24))) {
            // Future pickup: apply 5% discount
            return basePrice * 0.95;
        }
        return basePrice;
    }

    /**
     * C10. Apply subscription benefits to price
     */
    public PricingBreakdown applySubscriptionBenefit(Double basePrice, User user) {
        PricingBreakdown breakdown = new PricingBreakdown();
        breakdown.setBasePrice(basePrice);
        breakdown.setSubscriptionDiscount(0.0);
        breakdown.setFinalPrice(basePrice);

        Optional<UserSubscription> subscription = userSubscriptionRepository.findByUserAndIsActiveTrue(user);
        
        if (subscription.isPresent()) {
            UserSubscription userSub = subscription.get();
            SubscriptionPlan plan = userSub.getPlan();

            // Check if user has free deliveries available
            if (userSub.getDeliveriesUsed() < plan.getFreeDeliveries()) {
                breakdown.setSubscriptionDiscount(basePrice); // Full discount
                breakdown.setFinalPrice(0.0);
            } else {
                // Apply discount percentage on additional deliveries
                Double discount = basePrice * (plan.getDiscountPercentage() / 100);
                breakdown.setSubscriptionDiscount(discount);
                breakdown.setFinalPrice(basePrice - discount);
            }

            breakdown.setSubscriptionPlan(plan.getPlanName());
        }

        return breakdown;
    }

    /**
     * Calculate complete fare with all factors
     */
    public FareBreakdown calculateCompleteFare(
            Double actualWeight,
            Double volumetricWeight,
            Boolean hasInsurance,
            Double declaredValue,
            Double couponDiscount,
            String deliveryPreferences,
            LocalDateTime scheduledPickupAt,
            User user
    ) {
        FareBreakdown breakdown = new FareBreakdown();

        // Get chargeable weight
        Double chargeableWeight = getChargeableWeight(actualWeight, volumetricWeight);
        Double basePrice = calculateBasePrice(chargeableWeight);

        // Apply delivery preferences surcharge
        Double priceWithPreferences = applyDeliveryPreferenceSurcharge(basePrice, deliveryPreferences);

        // Apply scheduled pickup surcharge/discount
        Double priceWithScheduling = applyScheduledPickupSurcharge(priceWithPreferences, scheduledPickupAt);

        // Calculate insurance if applicable
        Double insuranceCharge = hasInsurance ? calculateInsuranceCharge(declaredValue) : 0.0;

        // Calculate subtotal
        Double subtotal = priceWithScheduling + insuranceCharge;

        // Apply subscription benefits
        PricingBreakdown subscriptionBreakdown = applySubscriptionBenefit(priceWithScheduling, user);
        Double priceAfterSubscription = subscriptionBreakdown.getFinalPrice() + insuranceCharge;

        // Apply coupon discount
        Double couponAmount = couponDiscount != null ? couponDiscount : 0.0;

        // Calculate tax (18% GST)
        Double taxableAmount = Math.max(0, priceAfterSubscription - couponAmount);
        Double tax = taxableAmount * 0.18;

        Double totalPrice = priceAfterSubscription - couponAmount + tax;

        breakdown.setBasePrice(basePrice);
        breakdown.setDeliveryPreferences(deliveryPreferences);
        breakdown.setDeliveryPreferenceSurcharge(priceWithPreferences - basePrice);
        breakdown.setSchedulingAdjustment(priceWithScheduling - priceWithPreferences);
        breakdown.setInsuranceCharge(insuranceCharge);
        breakdown.setSubtotal(subtotal);
        breakdown.setSubscriptionDiscount(subscriptionBreakdown.getSubscriptionDiscount());
        breakdown.setCouponDiscount(couponAmount);
        breakdown.setTax(tax);
        breakdown.setTotalPrice(totalPrice);
        breakdown.setSubscriptionPlan(subscriptionBreakdown.getSubscriptionPlan());

        return breakdown;
    }

    /**
     * Inner class for fare breakdown details
     */
    public static class FareBreakdown {
        private Double basePrice;
        private String deliveryPreferences;
        private Double deliveryPreferenceSurcharge;
        private Double schedulingAdjustment;
        private Double insuranceCharge;
        private Double subtotal;
        private Double subscriptionDiscount;
        private Double couponDiscount;
        private Double tax;
        private Double totalPrice;
        private String subscriptionPlan;

        public Double getBasePrice() { return basePrice; }
        public void setBasePrice(Double basePrice) { this.basePrice = basePrice; }
        public String getDeliveryPreferences() { return deliveryPreferences; }
        public void setDeliveryPreferences(String deliveryPreferences) { this.deliveryPreferences = deliveryPreferences; }
        public Double getDeliveryPreferenceSurcharge() { return deliveryPreferenceSurcharge; }
        public void setDeliveryPreferenceSurcharge(Double deliveryPreferenceSurcharge) { this.deliveryPreferenceSurcharge = deliveryPreferenceSurcharge; }
        public Double getSchedulingAdjustment() { return schedulingAdjustment; }
        public void setSchedulingAdjustment(Double schedulingAdjustment) { this.schedulingAdjustment = schedulingAdjustment; }
        public Double getInsuranceCharge() { return insuranceCharge; }
        public void setInsuranceCharge(Double insuranceCharge) { this.insuranceCharge = insuranceCharge; }
        public Double getSubtotal() { return subtotal; }
        public void setSubtotal(Double subtotal) { this.subtotal = subtotal; }
        public Double getSubscriptionDiscount() { return subscriptionDiscount; }
        public void setSubscriptionDiscount(Double subscriptionDiscount) { this.subscriptionDiscount = subscriptionDiscount; }
        public Double getCouponDiscount() { return couponDiscount; }
        public void setCouponDiscount(Double couponDiscount) { this.couponDiscount = couponDiscount; }
        public Double getTax() { return tax; }
        public void setTax(Double tax) { this.tax = tax; }
        public Double getTotalPrice() { return totalPrice; }
        public void setTotalPrice(Double totalPrice) { this.totalPrice = totalPrice; }
        public String getSubscriptionPlan() { return subscriptionPlan; }
        public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }
    }

    /**
     * Inner class for pricing breakdown with subscription
     */
    public static class PricingBreakdown {
        private Double basePrice;
        private Double subscriptionDiscount;
        private Double finalPrice;
        private String subscriptionPlan;

        public Double getBasePrice() { return basePrice; }
        public void setBasePrice(Double basePrice) { this.basePrice = basePrice; }
        public Double getSubscriptionDiscount() { return subscriptionDiscount; }
        public void setSubscriptionDiscount(Double subscriptionDiscount) { this.subscriptionDiscount = subscriptionDiscount; }
        public Double getFinalPrice() { return finalPrice; }
        public void setFinalPrice(Double finalPrice) { this.finalPrice = finalPrice; }
        public String getSubscriptionPlan() { return subscriptionPlan; }
        public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }
    }
}
