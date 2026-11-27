package com.courier.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Date;

@Entity
@Table(name = "couriers")
public class Courier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long courierId;

    @Column(unique = true)
    private String trackingId;

    @ManyToOne
    @JoinColumn(name = "sender_id")
    private User sender;

    @ManyToOne
    @JoinColumn(name = "agent_id")
    private User assignedAgent;

    private String receiverName;
    private String receiverPhone;
    private String pickupAddress;
    private String destination;
    private String parcelType;
    private Double weight;
    private Double distance;
    private Double price;

    // Dynamic pricing fields
    private String deliverySpeed = "STANDARD";
    private Double surgeMultiplier = 1.0;
    private Boolean isFragile = false;

    // Delivery failure and rescheduling fields
    private Integer deliveryAttempts = 0;
    private String failureReason;
    private String rescheduledSlot;
    private String alternateAddress;

    @Enumerated(EnumType.STRING)
    private CourierStatus status = CourierStatus.BOOKED;

    private String deliveryOtp;
    private boolean otpVerified = false;

    // Payment fields
    private String paymentId;
    private String paymentStatus = "PENDING"; // PENDING, PAID, FAILED
    private Date paymentDate;

    private LocalDateTime createdAt = LocalDateTime.now();

    public enum CourierStatus { BOOKED, PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, FAILED_ATTEMPT, RESCHEDULED, RETURNED_TO_ORIGIN }

    public Long getCourierId() { return courierId; }
    public void setCourierId(Long courierId) { this.courierId = courierId; }
    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }
    public User getSender() { return sender; }
    public void setSender(User sender) { this.sender = sender; }
    public String getReceiverName() { return receiverName; }
    public void setReceiverName(String receiverName) { this.receiverName = receiverName; }
    public String getReceiverPhone() { return receiverPhone; }
    public void setReceiverPhone(String receiverPhone) { this.receiverPhone = receiverPhone; }
    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }
    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }
    public String getParcelType() { return parcelType; }
    public void setParcelType(String parcelType) { this.parcelType = parcelType; }
    public Double getWeight() { return weight; }
    public void setWeight(Double weight) { this.weight = weight; }
    public Double getDistance() { return distance; }
    public void setDistance(Double distance) { this.distance = distance; }
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    public CourierStatus getStatus() { return status; }
    public void setStatus(CourierStatus status) { this.status = status; }
    public void setStatus(String status) { 
        try {
            this.status = CourierStatus.valueOf(status);
        } catch (IllegalArgumentException e) {
            this.status = CourierStatus.BOOKED;
        }
    }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public User getAssignedAgent() { return assignedAgent; }
    public void setAssignedAgent(User assignedAgent) { this.assignedAgent = assignedAgent; }
    public String getDeliveryOtp() { return deliveryOtp; }
    public void setDeliveryOtp(String deliveryOtp) { this.deliveryOtp = deliveryOtp; }
    public boolean isOtpVerified() { return otpVerified; }
    public void setOtpVerified(boolean otpVerified) { this.otpVerified = otpVerified; }
    
    // Payment getters and setters
    public String getPaymentId() { return paymentId; }
    public void setPaymentId(String paymentId) { this.paymentId = paymentId; }
    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
    public Date getPaymentDate() { return paymentDate; }
    public void setPaymentDate(Date paymentDate) { this.paymentDate = paymentDate; }

    public String getDeliverySpeed() { return deliverySpeed; }
    public void setDeliverySpeed(String deliverySpeed) { this.deliverySpeed = deliverySpeed; }
    public Double getSurgeMultiplier() { return surgeMultiplier; }
    public void setSurgeMultiplier(Double surgeMultiplier) { this.surgeMultiplier = surgeMultiplier; }
    public Boolean getIsFragile() { return isFragile; }
    public void setIsFragile(Boolean isFragile) { this.isFragile = isFragile; }

    public Integer getDeliveryAttempts() { return deliveryAttempts != null ? deliveryAttempts : 0; }
    public void setDeliveryAttempts(Integer deliveryAttempts) { this.deliveryAttempts = deliveryAttempts; }

    public String getFailureReason() { return failureReason; }
    public void setFailureReason(String failureReason) { this.failureReason = failureReason; }

    public String getRescheduledSlot() { return rescheduledSlot; }
    public void setRescheduledSlot(String rescheduledSlot) { this.rescheduledSlot = rescheduledSlot; }

    public String getAlternateAddress() { return alternateAddress; }
    public void setAlternateAddress(String alternateAddress) { this.alternateAddress = alternateAddress; }
}
