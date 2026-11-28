package com.courier.dto;

/**
 * C11. Packaging Shop Add-on
 * Request for ordering packaging materials
 */
public class PackagingOrderRequest {
    private Long courierId; // Can be null for standalone packaging order
    private Long materialId;
    private Integer quantity;

    public Long getCourierId() { return courierId; }
    public void setCourierId(Long courierId) { this.courierId = courierId; }
    public Long getMaterialId() { return materialId; }
    public void setMaterialId(Long materialId) { this.materialId = materialId; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}
