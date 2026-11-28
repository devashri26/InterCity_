package com.courier.dto;

import java.time.LocalDateTime;

/**
 * C1. Ratings & Reviews
 * Response DTO for displaying a rating
 */
public class RatingResponse {
    private Long ratingId;
    private Long courierId;
    private String trackingId;
    private String customerName;
    private String agentName;
    private Integer agentRating;
    private Integer deliveryRating;
    private String review;
    private LocalDateTime createdAt;

    public Long getRatingId() { return ratingId; }
    public void setRatingId(Long ratingId) { this.ratingId = ratingId; }
    public Long getCourierId() { return courierId; }
    public void setCourierId(Long courierId) { this.courierId = courierId; }
    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getAgentName() { return agentName; }
    public void setAgentName(String agentName) { this.agentName = agentName; }
    public Integer getAgentRating() { return agentRating; }
    public void setAgentRating(Integer agentRating) { this.agentRating = agentRating; }
    public Integer getDeliveryRating() { return deliveryRating; }
    public void setDeliveryRating(Integer deliveryRating) { this.deliveryRating = deliveryRating; }
    public String getReview() { return review; }
    public void setReview(String review) { this.review = review; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
