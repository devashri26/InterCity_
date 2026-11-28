package com.courier.controller;

import com.courier.dto.SavedAddressDTO;
import com.courier.service.AddressBookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/**
 * C4. Address Book
 * API endpoints for managing saved addresses
 */
@RestController
@RequestMapping("/api/address-book")
@CrossOrigin(origins = "*")
public class AddressBookController {

    @Autowired private AddressBookService addressService;

    /**
     * Save a new address
     */
    @PostMapping("/save")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<?> saveAddress(@RequestBody SavedAddressDTO dto, Principal principal) {
        try {
            SavedAddressDTO saved = addressService.saveAddress(dto, principal.getName());
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(new com.courier.dto.ErrorResponse("Failed to save address: " + e.getMessage()));
        }
    }

    /**
     * Get all saved addresses for logged-in user
     */
    @GetMapping("/my-addresses")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<?> getMyAddresses(Principal principal) {
        try {
            List<SavedAddressDTO> addresses = addressService.getUserAddresses(principal.getName());
            return ResponseEntity.ok(addresses);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(new com.courier.dto.ErrorResponse("Failed to load addresses: " + e.getMessage()));
        }
    }

    /**
     * Get addresses by type (PICKUP or DELIVERY)
     */
    @GetMapping("/by-type/{addressType}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<?> getAddressesByType(
            @PathVariable String addressType,
            Principal principal
    ) {
        try {
            List<SavedAddressDTO> addresses = addressService.getAddressesByType(principal.getName(), addressType);
            return ResponseEntity.ok(addresses);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(new com.courier.dto.ErrorResponse("Failed to load addresses: " + e.getMessage()));
        }
    }

    /**
     * Get default address for a type
     */
    @GetMapping("/default/{addressType}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<?> getDefaultAddress(
            @PathVariable String addressType,
            Principal principal
    ) {
        try {
            SavedAddressDTO address = addressService.getDefaultAddress(principal.getName(), addressType);
            return ResponseEntity.ok(address);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(new com.courier.dto.ErrorResponse("Failed to load default address: " + e.getMessage()));
        }
    }

    /**
     * Update a saved address
     */
    @PutMapping("/{addressId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<?> updateAddress(
            @PathVariable Long addressId,
            @RequestBody SavedAddressDTO dto,
            Principal principal
    ) {
        try {
            SavedAddressDTO updated = addressService.updateAddress(addressId, dto, principal.getName());
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(new com.courier.dto.ErrorResponse("Failed to update address: " + e.getMessage()));
        }
    }

    /**
     * Delete a saved address
     */
    @DeleteMapping("/{addressId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<?> deleteAddress(@PathVariable Long addressId, Principal principal) {
        try {
            addressService.deleteAddress(addressId, principal.getName());
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(400).body(new com.courier.dto.ErrorResponse("Failed to delete address: " + e.getMessage()));
        }
    }
}
