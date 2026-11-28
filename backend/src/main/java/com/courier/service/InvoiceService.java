package com.courier.service;

import com.courier.dto.InvoiceDTO;
import com.courier.model.Courier;
import com.courier.model.Invoice;
import com.courier.model.User;
import com.courier.repository.CourierRepository;
import com.courier.repository.InvoiceRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * C5. Invoice / Receipt PDF
 * Service for generating and managing invoices
 */
@Service
public class InvoiceService {

    @Autowired private InvoiceRepository invoiceRepository;
    @Autowired private CourierRepository courierRepository;
    @Autowired private UserRepository userRepository;

    /**
     * Generate invoice for a courier booking
     */
    public InvoiceDTO generateInvoice(
            Long courierId,
            Double basePrice,
            Double insuranceCharge,
            Double discountAmount,
            Double taxAmount
    ) {
        try {
            Courier courier = courierRepository.findById(courierId)
                    .orElseThrow(() -> new RuntimeException("Courier not found"));

            // Check if invoice already exists
            Optional<Invoice> existingInvoice = invoiceRepository.findByCourier(courier);
            if (existingInvoice.isPresent()) {
                System.out.println("[InvoiceService] Invoice already exists for courier: " + courierId);
                return convertToDTO(existingInvoice.get());
            }

            Invoice invoice = new Invoice();
            invoice.setCourier(courier);
            invoice.setCustomer(courier.getSender());
            invoice.setBasePrice(basePrice != null ? basePrice : 0.0);
            invoice.setInsuranceCharge(insuranceCharge != null ? insuranceCharge : 0.0);
            invoice.setDiscountAmount(discountAmount != null ? discountAmount : 0.0);
            invoice.setTaxAmount(taxAmount != null ? taxAmount : 0.0);

            Double totalAmount = (basePrice != null ? basePrice : 0.0) 
                    + (insuranceCharge != null ? insuranceCharge : 0.0) 
                    - (discountAmount != null ? discountAmount : 0.0) 
                    + (taxAmount != null ? taxAmount : 0.0);
            invoice.setTotalAmount(totalAmount);

            // Generate invoice number
            invoice.setInvoiceNumber(generateInvoiceNumber());
            invoice.setCreatedAt(LocalDateTime.now());

            Invoice saved = invoiceRepository.save(invoice);
            System.out.println("[InvoiceService] Invoice created successfully: " + invoice.getInvoiceNumber() + " for courier: " + courierId);
            return convertToDTO(saved);
        } catch (Exception e) {
            System.err.println("[InvoiceService] ERROR generating invoice for courier " + courierId + ": " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to generate invoice: " + e.getMessage());
        }
    }

    /**
     * Get invoice for a courier
     */
    public InvoiceDTO getInvoiceForCourier(Long courierId) {
        try {
            Courier courier = courierRepository.findById(courierId)
                    .orElseThrow(() -> new RuntimeException("Courier not found: " + courierId));

            Optional<Invoice> invoice = invoiceRepository.findByCourier(courier);
            if (invoice.isEmpty()) {
                System.out.println("[InvoiceService] No invoice found for courier: " + courierId);
                return null;
            }
            
            System.out.println("[InvoiceService] Found invoice for courier: " + courierId);
            return convertToDTO(invoice.get());
        } catch (Exception e) {
            System.err.println("[InvoiceService] ERROR getting invoice for courier " + courierId + ": " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Get invoices for a customer
     */
    public List<InvoiceDTO> getCustomerInvoices(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return invoiceRepository.findByCustomerOrderByCreatedAtDesc(customer)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Mark invoice as PDF generated and set file path
     */
    public void markPdfGenerated(Long invoiceId, String pdfFilePath) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        invoice.setPdfGenerated(true);
        invoice.setPdfFilePath(pdfFilePath);
        invoice.setGeneratedAt(LocalDateTime.now());
        invoiceRepository.save(invoice);
    }

    /**
     * Generate unique invoice number
     * Format: INV-YYYYMMDD-XXXXX (where XXXXX is sequential)
     */
    private String generateInvoiceNumber() {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");
        String datePart = LocalDateTime.now().format(formatter);
        String sequence = String.format("%05d", (int) (Math.random() * 100000));
        return "INV-" + datePart + "-" + sequence;
    }

    private InvoiceDTO convertToDTO(Invoice invoice) {
        InvoiceDTO dto = new InvoiceDTO();
        dto.setInvoiceId(invoice.getInvoiceId());
        dto.setInvoiceNumber(invoice.getInvoiceNumber());
        dto.setTrackingId(invoice.getCourier().getTrackingId());
        dto.setBasePrice(invoice.getBasePrice());
        dto.setInsuranceCharge(invoice.getInsuranceCharge());
        dto.setDiscountAmount(invoice.getDiscountAmount());
        dto.setTaxAmount(invoice.getTaxAmount());
        dto.setTotalAmount(invoice.getTotalAmount());
        dto.setPdfFilePath(invoice.getPdfFilePath());
        dto.setPdfGenerated(invoice.getPdfGenerated());
        dto.setGeneratedAt(invoice.getGeneratedAt());
        return dto;
    }
}
