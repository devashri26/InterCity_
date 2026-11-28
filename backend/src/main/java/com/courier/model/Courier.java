package com.courier.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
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
    @JsonIgnore
    private User sender;

    @ManyToOne
    @JoinColumn(name = "agent_id")
    @JsonIgnore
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

    // C2. Scheduled Pickup
    private LocalDateTime scheduledPickupAt;

    // C6. Return / Reverse Pickup
    private Boolean isReturnPickup = false;
    private Long originalCourierId; // References the original courier for return shipments

    // C8. Volumetric Weight
    private Double length; // in cm
    private Double width; // in cm
    private Double height; // in cm
    private Double volumetricWeight; // calculated weight
    private Double chargeableWeight; // max(actual weight, volumetric weight)

    // C9. Multi-stop / Chained Drop
    @OneToMany(cascade = CascadeType.ALL, mappedBy = "parentCourier")
    @JsonIgnore
    private java.util.List<DeliveryStop> deliveryStops; // Sequence of delivery points

    @Enumerated(EnumType.STRING)
    private CourierStatus status = CourierStatus.BOOKED;

    private String deliveryOtp;
    private boolean otpVerified = false;

    // Payment fields
    private String paymentId;
    private String paymentStatus = "PENDING"; // PENDING, PAID, FAILED
    private Date paymentDate;
    
    // C15. Booking Acceptance Timeout & Refund
    private LocalDateTime bookedAt;                  // When booking was created
    private LocalDateTime acceptedAt;              // When agent accepted
    private LocalDateTime acceptanceDeadline;      // 5 minutes from bookedAt
    private Boolean acceptanceWindowExpired = false; // true if 5-min timeout triggered
    private String refundStatus;                   // null, REFUND_INITIATED, REFUNDED, FAILED
    private String refundId;                       // Payment gateway refund ID
    private LocalDateTime refundInitiatedAt;
    private LocalDateTime refundCompletedAt;
    private Double refundAmount;
    private String refundReason;
    private Double cancellationFee = 0.0;         // Applied when customer cancels
    private LocalDateTime agentStartedTravelAt;   // When agent starts traveling to pickup
    private LocalDateTime agentReachedPickupAt;   // When agent reaches pickup location

    // Activity Timeline timestamps
    private LocalDateTime pickedUpAt;             // When status changed to PICKED_UP
    private LocalDateTime inTransitAt;            // When status changed to IN_TRANSIT
    private LocalDateTime outForDeliveryAt;       // When status changed to OUT_FOR_DELIVERY
    private LocalDateTime deliveredAt;            // When status changed to DELIVERED
    private LocalDateTime updatedAt;              // Generic last update timestamp

    // C7. Insurance Add-on
    private Boolean hasInsurance = false;
    private Double declaredValue; // Declared parcel value for insurance
    private Double insuranceCharge = 0.0;
    
    // C3. Coupon & Discount
    private String couponCode;
    private Double discountAmount = 0.0;

    // C14. Delivery Preferences
    private String deliveryPreferences; // JSON string or delimited: "LEAVE_AT_DOOR,RING_TWICE,CALL_BEFORE"

    private LocalDateTime createdAt = LocalDateTime.now();

    public enum CourierStatus { 
        SEARCHING_FOR_AGENT,    // C15: Booking created, waiting for agent acceptance
        AGENT_ASSIGNED,         // C15: Agent accepted within 5 minutes
        REQUEST_EXPIRED,        // C15: No agent accepted within 5 minutes
        BOOKED,                 // Legacy: kept for backward compatibility
        PICKED_UP, 
        IN_TRANSIT, 
        OUT_FOR_DELIVERY, 
        DELIVERED, 
        FAILED_ATTEMPT, 
        RESCHEDULED, 
        RETURNED_TO_ORIGIN,
        CUSTOMER_CANCELLED,     // C15: Customer cancelled before pickup
        PLATFORM_CANCELLED      // C15: Platform cancelled
    }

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

    // C2. Scheduled Pickup
    public LocalDateTime getScheduledPickupAt() { return scheduledPickupAt; }
    public void setScheduledPickupAt(LocalDateTime scheduledPickupAt) { this.scheduledPickupAt = scheduledPickupAt; }

    // C6. Return / Reverse Pickup
    public Boolean getIsReturnPickup() { return isReturnPickup; }
    public void setIsReturnPickup(Boolean isReturnPickup) { this.isReturnPickup = isReturnPickup; }
    public Long getOriginalCourierId() { return originalCourierId; }
    public void setOriginalCourierId(Long originalCourierId) { this.originalCourierId = originalCourierId; }

    // C8. Volumetric Weight
    public Double getLength() { return length; }
    public void setLength(Double length) { this.length = length; }
    public Double getWidth() { return width; }
    public void setWidth(Double width) { this.width = width; }
    public Double getHeight() { return height; }
    public void setHeight(Double height) { this.height = height; }
    public Double getVolumetricWeight() { return volumetricWeight; }
    public void setVolumetricWeight(Double volumetricWeight) { this.volumetricWeight = volumetricWeight; }
    public Double getChargeableWeight() { return chargeableWeight; }
    public void setChargeableWeight(Double chargeableWeight) { this.chargeableWeight = chargeableWeight; }

    // C9. Multi-stop / Chained Drop
    public java.util.List<DeliveryStop> getDeliveryStops() { return deliveryStops; }
    public void setDeliveryStops(java.util.List<DeliveryStop> deliveryStops) { this.deliveryStops = deliveryStops; }

    // C7. Insurance Add-on
    public Boolean getHasInsurance() { return hasInsurance; }
    public void setHasInsurance(Boolean hasInsurance) { this.hasInsurance = hasInsurance; }
    public Double getDeclaredValue() { return declaredValue; }
    public void setDeclaredValue(Double declaredValue) { this.declaredValue = declaredValue; }
    public Double getInsuranceCharge() { return insuranceCharge; }
    public void setInsuranceCharge(Double insuranceCharge) { this.insuranceCharge = insuranceCharge; }

    // C3. Coupon & Discount
    public String getCouponCode() { return couponCode; }
    public void setCouponCode(String couponCode) { this.couponCode = couponCode; }
    public Double getDiscountAmount() { return discountAmount != null ? discountAmount : 0.0; }
    public void setDiscountAmount(Double discountAmount) { this.discountAmount = discountAmount; }

    // C14. Delivery Preferences
    public String getDeliveryPreferences() { return deliveryPreferences; }
    public void setDeliveryPreferences(String deliveryPreferences) { this.deliveryPreferences = deliveryPreferences; }
    
    // C15. Booking Acceptance Timeout & Refund
    public LocalDateTime getBookedAt() { return bookedAt; }
    public void setBookedAt(LocalDateTime bookedAt) { this.bookedAt = bookedAt; }
    
    public LocalDateTime getAcceptedAt() { return acceptedAt; }
    public void setAcceptedAt(LocalDateTime acceptedAt) { this.acceptedAt = acceptedAt; }
    
    public LocalDateTime getAcceptanceDeadline() { return acceptanceDeadline; }
    public void setAcceptanceDeadline(LocalDateTime acceptanceDeadline) { this.acceptanceDeadline = acceptanceDeadline; }
    
    public Boolean getAcceptanceWindowExpired() { return acceptanceWindowExpired != null ? acceptanceWindowExpired : false; }
    public void setAcceptanceWindowExpired(Boolean acceptanceWindowExpired) { this.acceptanceWindowExpired = acceptanceWindowExpired; }
    
    public String getRefundStatus() { return refundStatus; }
    public void setRefundStatus(String refundStatus) { this.refundStatus = refundStatus; }
    
    public String getRefundId() { return refundId; }
    public void setRefundId(String refundId) { this.refundId = refundId; }
    
    public LocalDateTime getRefundInitiatedAt() { return refundInitiatedAt; }
    public void setRefundInitiatedAt(LocalDateTime refundInitiatedAt) { this.refundInitiatedAt = refundInitiatedAt; }
    
    public LocalDateTime getRefundCompletedAt() { return refundCompletedAt; }
    public void setRefundCompletedAt(LocalDateTime refundCompletedAt) { this.refundCompletedAt = refundCompletedAt; }
    
    public Double getRefundAmount() { return refundAmount; }
    public void setRefundAmount(Double refundAmount) { this.refundAmount = refundAmount; }
    
    public String getRefundReason() { return refundReason; }
    public void setRefundReason(String refundReason) { this.refundReason = refundReason; }
    
    public Double getCancellationFee() { return cancellationFee != null ? cancellationFee : 0.0; }
    public void setCancellationFee(Double cancellationFee) { this.cancellationFee = cancellationFee; }
    
    public LocalDateTime getAgentStartedTravelAt() { return agentStartedTravelAt; }
    public void setAgentStartedTravelAt(LocalDateTime agentStartedTravelAt) { this.agentStartedTravelAt = agentStartedTravelAt; }
    
    public LocalDateTime getAgentReachedPickupAt() { return agentReachedPickupAt; }
    public void setAgentReachedPickupAt(LocalDateTime agentReachedPickupAt) { this.agentReachedPickupAt = agentReachedPickupAt; }
    
    // Activity Timeline timestamps
    public LocalDateTime getPickedUpAt() { return pickedUpAt; }
    public void setPickedUpAt(LocalDateTime pickedUpAt) { this.pickedUpAt = pickedUpAt; }
    
    public LocalDateTime getInTransitAt() { return inTransitAt; }
    public void setInTransitAt(LocalDateTime inTransitAt) { this.inTransitAt = inTransitAt; }
    
    public LocalDateTime getOutForDeliveryAt() { return outForDeliveryAt; }
    public void setOutForDeliveryAt(LocalDateTime outForDeliveryAt) { this.outForDeliveryAt = outForDeliveryAt; }
    
    public LocalDateTime getDeliveredAt() { return deliveredAt; }
    public void setDeliveredAt(LocalDateTime deliveredAt) { this.deliveredAt = deliveredAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
