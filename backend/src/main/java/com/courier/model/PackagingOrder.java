package com.courier.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * C11. Packaging Shop Add-on
 * Tracks packaging material purchases
 */
@Entity
@Table(name = "packaging_orders")
public class PackagingOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long orderId;

    @ManyToOne
    @JoinColumn(name = "courier_id")
    private Courier courier;

    @ManyToOne
    @JoinColumn(name = "material_id")
    private PackagingMaterial material;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User customer;

    private Integer quantity;
    private Double pricePerUnit;
    private Double totalPrice;
    private LocalDateTime createdAt = LocalDateTime.now();

    // Getters and Setters
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public Courier getCourier() { return courier; }
    public void setCourier(Courier courier) { this.courier = courier; }
    public PackagingMaterial getMaterial() { return material; }
    public void setMaterial(PackagingMaterial material) { this.material = material; }
    public User getCustomer() { return customer; }
    public void setCustomer(User customer) { this.customer = customer; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public Double getPricePerUnit() { return pricePerUnit; }
    public void setPricePerUnit(Double pricePerUnit) { this.pricePerUnit = pricePerUnit; }
    public Double getTotalPrice() { return totalPrice; }
    public void setTotalPrice(Double totalPrice) { this.totalPrice = totalPrice; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
