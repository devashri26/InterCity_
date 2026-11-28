package com.courier.service;

import com.courier.dto.RatingRequest;
import com.courier.dto.RatingResponse;
import com.courier.model.Courier;
import com.courier.model.Rating;
import com.courier.model.User;
import com.courier.repository.CourierRepository;
import com.courier.repository.RatingRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * C1. Ratings & Reviews
 * Service for managing customer ratings and reviews
 */
@Service
public class RatingService {

    @Autowired private RatingRepository ratingRepository;
    @Autowired private CourierRepository courierRepository;
    @Autowired private UserRepository userRepository;

    /**
     * Submit a rating for a delivered courier
     */
    public RatingResponse submitRating(RatingRequest request, String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Courier courier = courierRepository.findById(request.getCourierId())
                .orElseThrow(() -> new RuntimeException("Courier not found"));

        // Verify that courier is delivered
        if (!courier.getStatus().equals(Courier.CourierStatus.DELIVERED)) {
            throw new RuntimeException("Can only rate delivered couriers");
        }

        Rating rating = new Rating();
        rating.setCourier(courier);
        rating.setCustomer(customer);
        rating.setDeliveryAgent(courier.getAssignedAgent());
        rating.setAgentRating(request.getAgentRating());
        rating.setDeliveryRating(request.getDeliveryRating());
        rating.setReview(request.getReview());
        rating.setCreatedAt(LocalDateTime.now());

        ratingRepository.save(rating);
        return convertToResponse(rating);
    }

    /**
     * Get ratings for a specific delivery agent (admin view)
     */
    public List<RatingResponse> getAgentRatings(Long agentId) {
        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new RuntimeException("Agent not found"));

        return ratingRepository.findByDeliveryAgentOrderByCreatedAtDesc(agent)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get ratings for the current delivery agent (agent can view their own)
     */
    public List<RatingResponse> getAgentRatingsForAgent(String agentEmail) {
        User agent = userRepository.findByEmail(agentEmail)
                .orElseThrow(() -> new RuntimeException("Agent not found"));

        return ratingRepository.findByDeliveryAgentOrderByCreatedAtDesc(agent)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get average rating for an agent
     */
    public Double getAgentAverageRating(Long agentId) {
        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new RuntimeException("Agent not found"));

        List<Rating> ratings = ratingRepository.findByDeliveryAgent(agent);
        if (ratings.isEmpty()) return 0.0;

        Double avgAgentRating = ratings.stream()
                .filter(r -> r.getAgentRating() != null)
                .mapToDouble(Rating::getAgentRating)
                .average()
                .orElse(0.0);
        return Math.round(avgAgentRating * 10.0) / 10.0; // Round to 1 decimal
    }

    /**
     * Get ratings submitted by a customer
     */
    public List<RatingResponse> getCustomerRatings(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ratingRepository.findByCustomer(customer)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get all ratings in the system (admin dashboard)
     */
    public List<RatingResponse> getAllRatings() {
        return ratingRepository.findAll()
                .stream()
                .sorted((r1, r2) -> r2.getCreatedAt().compareTo(r1.getCreatedAt()))
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    private RatingResponse convertToResponse(Rating rating) {
        RatingResponse response = new RatingResponse();
        response.setRatingId(rating.getRatingId());
        response.setCourierId(rating.getCourier().getCourierId());
        response.setTrackingId(rating.getCourier().getTrackingId());
        response.setCustomerName(rating.getCustomer() != null ? rating.getCustomer().getName() : "Unknown Customer");
        response.setAgentName(rating.getDeliveryAgent() != null ? rating.getDeliveryAgent().getName() : "Unknown");
        response.setAgentRating(rating.getAgentRating());
        response.setDeliveryRating(rating.getDeliveryRating());
        response.setReview(rating.getReview());
        response.setCreatedAt(rating.getCreatedAt());
        return response;
    }
}
