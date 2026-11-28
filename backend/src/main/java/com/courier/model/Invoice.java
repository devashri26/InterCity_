package com.courier.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * C5. Invoice / Receipt PDF
 * Automatically generated PDF invoice for each paid courier booking
 */
@Entity
@Table(name = "invoices")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long invoiceId;

    @Column(unique = true)
    private String invoiceNumber; // e.g., "INV-20240115-001"

    @ManyToOne
    @JoinColumn(name = "courier_id")
    private Courier courier;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User customer;

    private Double basePrice;
    private Double insuranceCharge = 0.0;
    private Double discountAmount = 0.0;
    private Double taxAmount = 0.0; // GST or similar
    private Double totalAmount;
    private String pdfFilePath; // Path or URL to the PDF file
    private Boolean pdfGenerated = false;
    private LocalDateTime generatedAt;
    private LocalDateTime createdAt = LocalDateTime.now();

    // Getters and Setters
    public Long getInvoiceId() { return invoiceId; }
    public void setInvoiceId(Long invoiceId) { this.invoiceId = invoiceId; }
    public String getInvoiceNumber() { return invoiceNumber; }
    public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }
    public Courier getCourier() { return courier; }
    public void setCourier(Courier courier) { this.courier = courier; }
    public User getCustomer() { return customer; }
    public void setCustomer(User customer) { this.customer = customer; }
    public Double getBasePrice() { return basePrice; }
    public void setBasePrice(Double basePrice) { this.basePrice = basePrice; }
    public Double getInsuranceCharge() { return insuranceCharge; }
    public void setInsuranceCharge(Double insuranceCharge) { this.insuranceCharge = insuranceCharge; }
    public Double getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(Double discountAmount) { this.discountAmount = discountAmount; }
    public Double getTaxAmount() { return taxAmount; }
    public void setTaxAmount(Double taxAmount) { this.taxAmount = taxAmount; }
    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }
    public String getPdfFilePath() { return pdfFilePath; }
    public void setPdfFilePath(String pdfFilePath) { this.pdfFilePath = pdfFilePath; }
    public Boolean getPdfGenerated() { return pdfGenerated; }
    public void setPdfGenerated(Boolean pdfGenerated) { this.pdfGenerated = pdfGenerated; }
    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
