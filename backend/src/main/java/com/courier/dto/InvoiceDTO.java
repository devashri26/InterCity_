package com.courier.dto;

import java.time.LocalDateTime;

/**
 * C5. Invoice / Receipt PDF
 * DTO for displaying invoice details
 */
public class InvoiceDTO {
    private Long invoiceId;
    private String invoiceNumber;
    private String trackingId;
    private Double basePrice;
    private Double insuranceCharge;
    private Double discountAmount;
    private Double taxAmount;
    private Double totalAmount;
    private String pdfFilePath;
    private Boolean pdfGenerated;
    private LocalDateTime generatedAt;

    public Long getInvoiceId() { return invoiceId; }
    public void setInvoiceId(Long invoiceId) { this.invoiceId = invoiceId; }
    public String getInvoiceNumber() { return invoiceNumber; }
    public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }
    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }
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
}
