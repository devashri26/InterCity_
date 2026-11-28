package com.courier.controller;

import com.courier.dto.ReturnRequestDTO;
import com.courier.service.ReturnService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

/**
 * C6. Return / Reverse Pickup
 * API endpoints for managing return requests
 */
@RestController
@RequestMapping("/api/returns")
@CrossOrigin(origins = "*")
public class ReturnController {

    @Autowired private ReturnService returnService;

    /**
     * Create a return request for a delivered courier
     */
    @PostMapping("/request")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ReturnRequestDTO> createReturnRequest(
            @RequestBody Map<String, String> body,
            Principal principal
    ) {
        String trackingId = body.get("trackingId");
        String returnReason = body.get("returnReason");
        String returnNotes = body.get("returnNotes");
        String returnPickupAddress = body.get("returnPickupAddress");

        ReturnRequestDTO returnRequest = returnService.createReturnRequest(
                trackingId,
                returnReason,
                returnNotes,
                returnPickupAddress,
                principal.getName()
        );

        return ResponseEntity.ok(returnRequest);
    }

    /**
     * Get all return requests for logged-in customer
     */
    @GetMapping("/my-returns")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<ReturnRequestDTO>> getMyReturns(Principal principal) {
        List<ReturnRequestDTO> returns = returnService.getCustomerReturns(principal.getName());
        return ResponseEntity.ok(returns);
    }

    /**
     * Get return request details
     */
    @GetMapping("/{returnId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    public ResponseEntity<ReturnRequestDTO> getReturnRequest(
            @PathVariable Long returnId,
            Principal principal
    ) {
        ReturnRequestDTO returnRequest = returnService.getReturnRequest(returnId, principal.getName());
        return ResponseEntity.ok(returnRequest);
    }

    /**
     * Approve a return request (admin only)
     */
    @PostMapping("/{returnId}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ReturnRequestDTO> approveReturn(@PathVariable Long returnId) {
        ReturnRequestDTO returnRequest = returnService.approveReturn(returnId);
        return ResponseEntity.ok(returnRequest);
    }

    /**
     * Reject a return request (admin only)
     */
    @PostMapping("/{returnId}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ReturnRequestDTO> rejectReturn(@PathVariable Long returnId) {
        ReturnRequestDTO returnRequest = returnService.rejectReturn(returnId);
        return ResponseEntity.ok(returnRequest);
    }

    /**
     * Update return status (admin/agent)
     */
    @PutMapping("/{returnId}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('DELIVERY_AGENT')")
    public ResponseEntity<ReturnRequestDTO> updateReturnStatus(
            @PathVariable Long returnId,
            @RequestBody Map<String, String> body
    ) {
        String status = body.get("status");
        ReturnRequestDTO returnRequest = returnService.updateReturnStatus(returnId, status);
        return ResponseEntity.ok(returnRequest);
    }

    /**
     * Get all pending returns (admin only)
     */
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ReturnRequestDTO>> getPendingReturns() {
        List<ReturnRequestDTO> returns = returnService.getPendingReturns();
        return ResponseEntity.ok(returns);
    }
}

