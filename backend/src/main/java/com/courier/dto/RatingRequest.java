package com.courier.dto;

/**
 * C1. Ratings & Reviews
 * Request DTO for submitting a rating/review
 */
public class RatingRequest {
    private Long courierId;
    private Integer agentRating; // 1-5
    private Integer deliveryRating; // 1-5
    private String review;

    public Long getCourierId() { return courierId; }
    public void setCourierId(Long courierId) { this.courierId = courierId; }
    public Integer getAgentRating() { return agentRating; }
    public void setAgentRating(Integer agentRating) { this.agentRating = agentRating; }
    public Integer getDeliveryRating() { return deliveryRating; }
    public void setDeliveryRating(Integer deliveryRating) { this.deliveryRating = deliveryRating; }
    public String getReview() { return review; }
    public void setReview(String review) { this.review = review; }
}
