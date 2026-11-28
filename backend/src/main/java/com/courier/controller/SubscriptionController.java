package com.courier.controller;

import com.courier.dto.SubscriptionPlanDTO;
import com.courier.model.UserSubscription;
import com.courier.service.SubscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/**
 * C10. Subscription Plans
 * API endpoints for managing subscriptions
 */
@RestController
@RequestMapping("/api/subscriptions")
@CrossOrigin(origins = "*")
public class SubscriptionController {

    @Autowired private SubscriptionService subscriptionService;

    /**
     * Get all active subscription plans
     */
    @GetMapping("/plans")
    public ResponseEntity<List<SubscriptionPlanDTO>> getActivePlans() {
        List<SubscriptionPlanDTO> plans = subscriptionService.getAllActivePlans();
        return ResponseEntity.ok(plans);
    }

    /**
     * Subscribe to a plan
     */
    @PostMapping("/subscribe/{planId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<UserSubscription> subscribeToPlan(@PathVariable Long planId, Principal principal) {
        UserSubscription subscription = subscriptionService.subscribeUserToPlan(planId, principal.getName());
        return ResponseEntity.ok(subscription);
    }

    /**
     * Get my current subscription
     */
    @GetMapping("/my-subscription")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<UserSubscription> getMySubscription(Principal principal) {
        UserSubscription subscription = subscriptionService.getUserSubscription(principal.getName());
        return ResponseEntity.ok(subscription);
    }

    /**
     * Check if user has free deliveries available
     */
    @GetMapping("/has-free-deliveries")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Boolean> hasFreeDeliveries(Principal principal) {
        Boolean hasFreeDel = subscriptionService.hasFreeDeliveries(principal.getName());
        return ResponseEntity.ok(hasFreeDel);
    }

    /**
     * Cancel subscription
     */
    @PostMapping("/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Void> cancelSubscription(Principal principal) {
        subscriptionService.cancelSubscription(principal.getName());
        return ResponseEntity.ok().build();
    }
}
