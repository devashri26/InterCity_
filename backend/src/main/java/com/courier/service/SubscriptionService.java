package com.courier.service;

import com.courier.dto.SubscriptionPlanDTO;
import com.courier.model.SubscriptionPlan;
import com.courier.model.User;
import com.courier.model.UserSubscription;
import com.courier.repository.SubscriptionPlanRepository;
import com.courier.repository.UserRepository;
import com.courier.repository.UserSubscriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * C10. Subscription Plans
 * Service for managing subscription plans and user subscriptions
 */
@Service
public class SubscriptionService {

    @Autowired private SubscriptionPlanRepository planRepository;
    @Autowired private UserSubscriptionRepository userSubscriptionRepository;
    @Autowired private UserRepository userRepository;

    /**
     * Get all active subscription plans
     */
    public List<SubscriptionPlanDTO> getAllActivePlans() {
        return planRepository.findByIsActiveTrue()
                .stream()
                .map(this::convertPlanToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Subscribe a user to a plan
     */
    public UserSubscription subscribeUserToPlan(Long planId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SubscriptionPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Plan not found"));

        // Cancel any existing active subscription
        Optional<UserSubscription> existingSubscription = userSubscriptionRepository.findByUserAndIsActiveTrue(user);
        if (existingSubscription.isPresent()) {
            UserSubscription old = existingSubscription.get();
            old.setIsActive(false);
            userSubscriptionRepository.save(old);
        }

        // Create new subscription
        UserSubscription subscription = new UserSubscription();
        subscription.setUser(user);
        subscription.setPlan(plan);
        subscription.setStartDate(LocalDateTime.now());
        subscription.setEndDate(LocalDateTime.now().plusMonths(1));
        subscription.setDeliveriesUsed(0);
        subscription.setIsActive(true);
        subscription.setCreatedAt(LocalDateTime.now());

        return userSubscriptionRepository.save(subscription);
    }

    /**
     * Get user's current subscription
     */
    public UserSubscription getUserSubscription(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return userSubscriptionRepository.findByUserAndIsActiveTrue(user)
                .orElse(null);
    }

    /**
     * Check if user has free deliveries available
     */
    public Boolean hasFreeDeliveries(String userEmail) {
        UserSubscription subscription = getUserSubscription(userEmail);
        if (subscription == null) return false;

        SubscriptionPlan plan = subscription.getPlan();
        return subscription.getDeliveriesUsed() < plan.getFreeDeliveries();
    }

    /**
     * Increment delivery count for user's subscription
     */
    public void incrementDeliveryCount(String userEmail) {
        UserSubscription subscription = getUserSubscription(userEmail);
        if (subscription != null) {
            subscription.setDeliveriesUsed(subscription.getDeliveriesUsed() + 1);
            userSubscriptionRepository.save(subscription);
        }
    }

    /**
     * Reset delivery count at start of month
     */
    public void resetMonthlyDeliveryCount(String userEmail) {
        UserSubscription subscription = getUserSubscription(userEmail);
        if (subscription != null) {
            subscription.setDeliveriesUsed(0);
            subscription.setStartDate(LocalDateTime.now());
            subscription.setEndDate(LocalDateTime.now().plusMonths(1));
            userSubscriptionRepository.save(subscription);
        }
    }

    /**
     * Cancel user's subscription
     */
    public void cancelSubscription(String userEmail) {
        UserSubscription subscription = getUserSubscription(userEmail);
        if (subscription != null) {
            subscription.setIsActive(false);
            userSubscriptionRepository.save(subscription);
        }
    }

    private SubscriptionPlanDTO convertPlanToDTO(SubscriptionPlan plan) {
        SubscriptionPlanDTO dto = new SubscriptionPlanDTO();
        dto.setPlanId(plan.getPlanId());
        dto.setPlanName(plan.getPlanName());
        dto.setDescription(plan.getDescription());
        dto.setMonthlyPrice(plan.getMonthlyPrice());
        dto.setFreeDeliveries(plan.getFreeDeliveries());
        dto.setDiscountPercentage(plan.getDiscountPercentage());
        return dto;
    }
}
