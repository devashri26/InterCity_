package com.courier.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * C11. Packaging Shop Add-on
 * Customers can purchase packaging materials during booking
 */
@Entity
@Table(name = "packaging_materials")
public class PackagingMaterial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long materialId;

    private String name; // e.g., "Cardboard Box - M", "Bubble Wrap Roll"
    private String description;
    private String size; // e.g., "Medium", "30cm x 20cm x 10cm"
    private Double price;
    private Integer stockQuantity;
    private Boolean isAvailable = true;
    private LocalDateTime createdAt = LocalDateTime.now();

    // Getters and Setters
    public Long getMaterialId() { return materialId; }
    public void setMaterialId(Long materialId) { this.materialId = materialId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
