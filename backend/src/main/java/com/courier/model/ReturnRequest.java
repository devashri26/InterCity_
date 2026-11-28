package com.courier.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * C6. Return / Reverse Pickup
 * Tracks return shipments after delivery
 */
@Entity
@Table(name = "return_requests")
public class ReturnRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long returnId;

    @ManyToOne
    @JoinColumn(name = "original_courier_id")
    private Courier originalCourier;

    @ManyToOne
    @JoinColumn(name = "return_courier_id", nullable = true)
    private Courier returnCourier; // Links to new reverse courier if created

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private User customer;

    private String returnReason; // "Damaged", "Wrong Item", "Not Required", etc.
    private String returnNotes;
    private String returnPickupAddress;
    private String returnDeliveryAddress; // Where to send back (usually sender's address)
    
    @Enumerated(EnumType.STRING)
    private ReturnStatus status = ReturnStatus.PENDING; // PENDING, APPROVED, PICKED_UP, IN_TRANSIT, DELIVERED, REJECTED

    private LocalDateTime requestedAt = LocalDateTime.now();
    private LocalDateTime approvedAt;
    private LocalDateTime completedAt;

    public enum ReturnStatus { PENDING, APPROVED, PICKED_UP, IN_TRANSIT, DELIVERED, REJECTED }

    // Getters and Setters
    public Long getReturnId() { return returnId; }
    public void setReturnId(Long returnId) { this.returnId = returnId; }
    
    public Courier getOriginalCourier() { return originalCourier; }
    public void setOriginalCourier(Courier originalCourier) { this.originalCourier = originalCourier; }
    
    public Courier getReturnCourier() { return returnCourier; }
    public void setReturnCourier(Courier returnCourier) { this.returnCourier = returnCourier; }
    
    public User getCustomer() { return customer; }
    public void setCustomer(User customer) { this.customer = customer; }
    
    public String getReturnReason() { return returnReason; }
    public void setReturnReason(String returnReason) { this.returnReason = returnReason; }
    
    public String getReturnNotes() { return returnNotes; }
    public void setReturnNotes(String returnNotes) { this.returnNotes = returnNotes; }
    
    public String getReturnPickupAddress() { return returnPickupAddress; }
    public void setReturnPickupAddress(String returnPickupAddress) { this.returnPickupAddress = returnPickupAddress; }
    
    public String getReturnDeliveryAddress() { return returnDeliveryAddress; }
    public void setReturnDeliveryAddress(String returnDeliveryAddress) { this.returnDeliveryAddress = returnDeliveryAddress; }
    
    public ReturnStatus getStatus() { return status; }
    public void setStatus(ReturnStatus status) { this.status = status; }
    public void setStatus(String status) {
        try {
            this.status = ReturnStatus.valueOf(status);
        } catch (IllegalArgumentException e) {
            this.status = ReturnStatus.PENDING;
        }
    }
    
    public LocalDateTime getRequestedAt() { return requestedAt; }
    public void setRequestedAt(LocalDateTime requestedAt) { this.requestedAt = requestedAt; }
    
    public LocalDateTime getApprovedAt() { return approvedAt; }
    public void setApprovedAt(LocalDateTime approvedAt) { this.approvedAt = approvedAt; }
    
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
