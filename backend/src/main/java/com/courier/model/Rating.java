package com.courier.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * C1. Ratings & Reviews
 * Customer rates the delivery agent and delivery experience after parcel is marked DELIVERED
 */
@Entity
@Table(name = "ratings")
public class Rating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ratingId;

    @ManyToOne
    @JoinColumn(name = "courier_id")
    private Courier courier;

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private User customer;

    @ManyToOne
    @JoinColumn(name = "agent_id")
    private User deliveryAgent;

    // Rating scale 1-5
    private Integer agentRating; // How good was the delivery agent
    private Integer deliveryRating; // How was the overall delivery experience
    private String review; // Text review
    private LocalDateTime createdAt = LocalDateTime.now();

    // Getters and Setters
    public Long getRatingId() { return ratingId; }
    public void setRatingId(Long ratingId) { this.ratingId = ratingId; }
    public Courier getCourier() { return courier; }
    public void setCourier(Courier courier) { this.courier = courier; }
    public User getCustomer() { return customer; }
    public void setCustomer(User customer) { this.customer = customer; }
    public User getDeliveryAgent() { return deliveryAgent; }
    public void setDeliveryAgent(User deliveryAgent) { this.deliveryAgent = deliveryAgent; }
    public Integer getAgentRating() { return agentRating; }
    public void setAgentRating(Integer agentRating) { this.agentRating = agentRating; }
    public Integer getDeliveryRating() { return deliveryRating; }
    public void setDeliveryRating(Integer deliveryRating) { this.deliveryRating = deliveryRating; }
    public String getReview() { return review; }
    public void setReview(String review) { this.review = review; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
