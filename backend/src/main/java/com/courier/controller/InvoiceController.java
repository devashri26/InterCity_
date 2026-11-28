package com.courier.controller;

import com.courier.dto.InvoiceDTO;
import com.courier.dto.ErrorResponse;
import com.courier.service.InvoiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/**
 * C5. Invoice / Receipt PDF
 * API endpoints for managing invoices
 */
@RestController
@RequestMapping("/api/invoices")
@CrossOrigin(origins = "*")
public class InvoiceController {

    @Autowired private InvoiceService invoiceService;

    /**
     * Get invoice for a courier
     */
    @GetMapping("/{courierId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    public ResponseEntity<?> getInvoiceForCourier(@PathVariable Long courierId) {
        try {
            System.out.println("[InvoiceController] Getting invoice for courier: " + courierId);
            InvoiceDTO invoice = invoiceService.getInvoiceForCourier(courierId);
            if (invoice == null) {
                System.out.println("[InvoiceController] Invoice not found for courier: " + courierId);
                return ResponseEntity.status(404).body(new ErrorResponse("Invoice not found for courier: " + courierId));
            }
            System.out.println("[InvoiceController] Invoice found: " + invoice.getInvoiceNumber());
            return ResponseEntity.ok(invoice);
        } catch (Exception e) {
            System.err.println("[InvoiceController] ERROR: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(new ErrorResponse("Error retrieving invoice: " + e.getMessage()));
        }
    }

    /**
     * Get all invoices for logged-in customer
     */
    @GetMapping("/my-invoices")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<InvoiceDTO>> getMyInvoices(Principal principal) {
        List<InvoiceDTO> invoices = invoiceService.getCustomerInvoices(principal.getName());
        return ResponseEntity.ok(invoices);
    }

    /**
     * Download invoice PDF (would trigger PDF generation in real scenario)
     */
    @GetMapping("/{invoiceId}/download")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<String> downloadInvoicePdf(@PathVariable Long invoiceId) {
        // This would typically return the PDF file bytes
        // For now, returning the file path
        return ResponseEntity.ok("PDF download initiated for invoice: " + invoiceId);
    }
    
    /**
     * TESTING: Create invoice for a courier (useful for testing without full booking flow)
     */
    @PostMapping("/create-for-courier/{courierId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createInvoiceForCourier(
            @PathVariable Long courierId,
            @RequestParam(required = false, defaultValue = "100.0") Double basePrice
    ) {
        try {
            System.out.println("[InvoiceController] Creating invoice for courier: " + courierId + ", basePrice: " + basePrice);
            InvoiceDTO invoice = invoiceService.generateInvoice(
                courierId,
                basePrice,
                basePrice * 0.1,  // 10% insurance
                0.0,              // no discount
                basePrice * 0.05  // 5% tax
            );
            System.out.println("[InvoiceController] Invoice created: " + invoice.getInvoiceNumber());
            return ResponseEntity.ok(invoice);
        } catch (Exception e) {
            System.err.println("[InvoiceController] ERROR creating invoice: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(new ErrorResponse("Error creating invoice: " + e.getMessage()));
        }
    }
}
