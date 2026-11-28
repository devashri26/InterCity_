package com.courier.model;

import jakarta.persistence.*;

/**
 * C15. Configurable cancellation policy
 * Defines cancellation fees at different booking stages
 */
@Entity
@Table(name = "cancellation_policies")
public class CancellationPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long policyId;

    // Cancellation fee while searching for agent
    private Double searchingFeePercent = 0.0;      // 0% = no fee
    private Double searchingFeeLumpsum = 0.0;

    // Cancellation fee after agent starts travelling to pickup
    private Double travellingFeePercent = 0.0;
    private Double travellingFeeLumpsum = 30.0;    // ₹30 lumpsum

    // Cancellation fee after agent reaches pickup location
    private Double reachedFeePercent = 0.0;
    private Double reachedFeeLumpsum = 40.0;       // ₹40 lumpsum

    // After pickup: cancellation disabled
    private Boolean cancellationAllowedAfterPickup = false;

    private Boolean active = true;

    public Long getPolicyId() { return policyId; }
    public void setPolicyId(Long policyId) { this.policyId = policyId; }

    public Double getSearchingFeePercent() { return searchingFeePercent; }
    public void setSearchingFeePercent(Double searchingFeePercent) { this.searchingFeePercent = searchingFeePercent; }

    public Double getSearchingFeeLumpsum() { return searchingFeeLumpsum; }
    public void setSearchingFeeLumpsum(Double searchingFeeLumpsum) { this.searchingFeeLumpsum = searchingFeeLumpsum; }

    public Double getTravellingFeePercent() { return travellingFeePercent; }
    public void setTravellingFeePercent(Double travellingFeePercent) { this.travellingFeePercent = travellingFeePercent; }

    public Double getTravellingFeeLumpsum() { return travellingFeeLumpsum; }
    public void setTravellingFeeLumpsum(Double travellingFeeLumpsum) { this.travellingFeeLumpsum = travellingFeeLumpsum; }

    public Double getReachedFeePercent() { return reachedFeePercent; }
    public void setReachedFeePercent(Double reachedFeePercent) { this.reachedFeePercent = reachedFeePercent; }

    public Double getReachedFeeLumpsum() { return reachedFeeLumpsum; }
    public void setReachedFeeLumpsum(Double reachedFeeLumpsum) { this.reachedFeeLumpsum = reachedFeeLumpsum; }

    public Boolean getCancellationAllowedAfterPickup() { return cancellationAllowedAfterPickup; }
    public void setCancellationAllowedAfterPickup(Boolean cancellationAllowedAfterPickup) { this.cancellationAllowedAfterPickup = cancellationAllowedAfterPickup; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
