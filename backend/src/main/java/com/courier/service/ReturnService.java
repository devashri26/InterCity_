package com.courier.service;

import com.courier.dto.ReturnRequestDTO;
import com.courier.model.Courier;
import com.courier.model.ReturnRequest;
import com.courier.model.ReturnRequest.ReturnStatus;
import com.courier.model.User;
import com.courier.repository.CourierRepository;
import com.courier.repository.ReturnRequestRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * C6. Return / Reverse Pickup
 * Service for managing return requests
 */
@Service
public class ReturnService {

    @Autowired private ReturnRequestRepository returnRepository;
    @Autowired private CourierRepository courierRepository;
    @Autowired private UserRepository userRepository;

    /**
     * Create a return request for a delivered courier
     */
    public ReturnRequestDTO createReturnRequest(
            String trackingId,
            String returnReason,
            String returnNotes,
            String returnPickupAddress,
            String userEmail
    ) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found"));

        // Verify courier is delivered
        if (!courier.getStatus().equals(Courier.CourierStatus.DELIVERED)) {
            throw new RuntimeException("Can only return delivered couriers");
        }

        User customer = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Verify customer is the sender
        if (!courier.getSender().getUserId().equals(customer.getUserId())) {
            throw new RuntimeException("Only the sender can request a return");
        }

        ReturnRequest returnRequest = new ReturnRequest();
        returnRequest.setOriginalCourier(courier);
        returnRequest.setCustomer(customer);
        returnRequest.setReturnReason(returnReason);
        returnRequest.setReturnNotes(returnNotes);
        returnRequest.setReturnPickupAddress(returnPickupAddress);
        returnRequest.setReturnDeliveryAddress(courier.getPickupAddress()); // Send back to original pickup
        returnRequest.setStatus(ReturnStatus.PENDING);
        returnRequest.setRequestedAt(LocalDateTime.now());

        ReturnRequest saved = returnRepository.save(returnRequest);
        return convertToDTO(saved);
    }

    /**
     * Get all return requests for a customer
     */
    public List<ReturnRequestDTO> getCustomerReturns(String userEmail) {
        User customer = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return returnRepository.findByCustomer(customer)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get return request details
     */
    public ReturnRequestDTO getReturnRequest(Long returnId, String userEmail) {
        ReturnRequest returnRequest = returnRepository.findById(returnId)
                .orElseThrow(() -> new RuntimeException("Return request not found"));

        User customer = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!returnRequest.getCustomer().getUserId().equals(customer.getUserId())) {
            throw new RuntimeException("Unauthorized");
        }

        return convertToDTO(returnRequest);
    }

    /**
     * Approve a return request (admin/system)
     */
    public ReturnRequestDTO approveReturn(Long returnId) {
        ReturnRequest returnRequest = returnRepository.findById(returnId)
                .orElseThrow(() -> new RuntimeException("Return request not found"));

        returnRequest.setStatus(ReturnStatus.APPROVED);
        returnRequest.setApprovedAt(LocalDateTime.now());

        ReturnRequest updated = returnRepository.save(returnRequest);
        return convertToDTO(updated);
    }

    /**
     * Reject a return request
     */
    public ReturnRequestDTO rejectReturn(Long returnId) {
        ReturnRequest returnRequest = returnRepository.findById(returnId)
                .orElseThrow(() -> new RuntimeException("Return request not found"));

        returnRequest.setStatus(ReturnStatus.REJECTED);
        ReturnRequest updated = returnRepository.save(returnRequest);
        return convertToDTO(updated);
    }

    /**
     * Update return status (called by agents during return pickup/delivery)
     */
    public ReturnRequestDTO updateReturnStatus(Long returnId, String status) {
        ReturnRequest returnRequest = returnRepository.findById(returnId)
                .orElseThrow(() -> new RuntimeException("Return request not found"));

        try {
            returnRequest.setStatus(ReturnStatus.valueOf(status));
            if (status.equals("DELIVERED")) {
                returnRequest.setCompletedAt(LocalDateTime.now());
            }
            ReturnRequest updated = returnRepository.save(returnRequest);
            return convertToDTO(updated);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status: " + status);
        }
    }

    /**
     * Get all pending return requests (for admin)
     */
    public List<ReturnRequestDTO> getPendingReturns() {
        return returnRepository.findByStatus(ReturnStatus.PENDING)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private ReturnRequestDTO convertToDTO(ReturnRequest returnRequest) {
        ReturnRequestDTO dto = new ReturnRequestDTO();
        dto.setReturnId(returnRequest.getReturnId());
        dto.setOriginalTrackingId(returnRequest.getOriginalCourier().getTrackingId());
        dto.setReturnReason(returnRequest.getReturnReason());
        dto.setReturnNotes(returnRequest.getReturnNotes());
        dto.setReturnPickupAddress(returnRequest.getReturnPickupAddress());
        dto.setReturnDeliveryAddress(returnRequest.getReturnDeliveryAddress());
        dto.setStatus(returnRequest.getStatus().toString());
        dto.setRequestedAt(returnRequest.getRequestedAt());
        dto.setApprovedAt(returnRequest.getApprovedAt());
        dto.setCompletedAt(returnRequest.getCompletedAt());
        return dto;
    }
}
