package com.courier.controller;

import com.courier.dto.RatingRequest;
import com.courier.dto.RatingResponse;
import com.courier.service.RatingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/**
 * C1. Ratings & Reviews
 * API endpoints for managing ratings and reviews
 */
@RestController
@RequestMapping("/api/ratings")
@CrossOrigin(origins = "*")
public class RatingController {

    @Autowired private RatingService ratingService;

    /**
     * Submit a rating for a delivered courier
     */
    @PostMapping("/submit")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<RatingResponse> submitRating(@RequestBody RatingRequest request, Principal principal) {
        RatingResponse response = ratingService.submitRating(request, principal.getName());
        return ResponseEntity.ok(response);
    }

    /**
     * Get all ratings in the system (admin only)
     */
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RatingResponse>> getAllRatings() {
        List<RatingResponse> ratings = ratingService.getAllRatings();
        return ResponseEntity.ok(ratings);
    }

    /**
     * Get all ratings for a delivery agent (admin only)
     */
    @GetMapping("/agent/{agentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RatingResponse>> getAgentRatings(@PathVariable Long agentId) {
        List<RatingResponse> ratings = ratingService.getAgentRatings(agentId);
        return ResponseEntity.ok(ratings);
    }

    /**
     * Get my ratings (agent can view their own ratings, admin can view all)
     */
    @GetMapping("/my-ratings-agent")
    @PreAuthorize("hasRole('DELIVERY_AGENT') or hasRole('ADMIN')")
    public ResponseEntity<List<RatingResponse>> getMyAgentRatings(Principal principal) {
        List<RatingResponse> ratings = ratingService.getAgentRatingsForAgent(principal.getName());
        return ResponseEntity.ok(ratings);
    }

    /**
     * Get average rating for an agent
     */
    @GetMapping("/agent/{agentId}/average")
    public ResponseEntity<Double> getAgentAverageRating(@PathVariable Long agentId) {
        Double avgRating = ratingService.getAgentAverageRating(agentId);
        return ResponseEntity.ok(avgRating);
    }

    /**
     * Get all ratings submitted by a customer
     */
    @GetMapping("/my-ratings")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<RatingResponse>> getMyRatings(Principal principal) {
        List<RatingResponse> ratings = ratingService.getCustomerRatings(principal.getName());
        return ResponseEntity.ok(ratings);
    }
}
