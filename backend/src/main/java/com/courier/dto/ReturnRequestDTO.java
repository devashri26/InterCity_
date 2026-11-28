package com.courier.dto;

import java.time.LocalDateTime;

public class ReturnRequestDTO {
    private Long returnId;
    private String originalTrackingId;
    private String returnReason;
    private String returnNotes;
    private String returnPickupAddress;
    private String returnDeliveryAddress;
    private String status;
    private LocalDateTime requestedAt;
    private LocalDateTime approvedAt;
    private LocalDateTime completedAt;

    public Long getReturnId() { return returnId; }
    public void setReturnId(Long returnId) { this.returnId = returnId; }

    public String getOriginalTrackingId() { return originalTrackingId; }
    public void setOriginalTrackingId(String originalTrackingId) { this.originalTrackingId = originalTrackingId; }

    public String getReturnReason() { return returnReason; }
    public void setReturnReason(String returnReason) { this.returnReason = returnReason; }

    public String getReturnNotes() { return returnNotes; }
    public void setReturnNotes(String returnNotes) { this.returnNotes = returnNotes; }

    public String getReturnPickupAddress() { return returnPickupAddress; }
    public void setReturnPickupAddress(String returnPickupAddress) { this.returnPickupAddress = returnPickupAddress; }

    public String getReturnDeliveryAddress() { return returnDeliveryAddress; }
    public void setReturnDeliveryAddress(String returnDeliveryAddress) { this.returnDeliveryAddress = returnDeliveryAddress; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getRequestedAt() { return requestedAt; }
    public void setRequestedAt(LocalDateTime requestedAt) { this.requestedAt = requestedAt; }

    public LocalDateTime getApprovedAt() { return approvedAt; }
    public void setApprovedAt(LocalDateTime approvedAt) { this.approvedAt = approvedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
