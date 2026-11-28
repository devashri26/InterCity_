package com.courier.service;

import com.courier.dto.SavedAddressDTO;
import com.courier.model.SavedAddress;
import com.courier.model.User;
import com.courier.repository.SavedAddressRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * C4. Address Book
 * Service for managing saved addresses
 */
@Service
public class AddressBookService {

    @Autowired private SavedAddressRepository addressRepository;
    @Autowired private UserRepository userRepository;

    /**
     * Save a new address for a user
     */
    public SavedAddressDTO saveAddress(SavedAddressDTO dto, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SavedAddress address = new SavedAddress();
        address.setUser(user);
        address.setLabel(dto.getLabel());
        address.setRecipientName(dto.getRecipientName());
        address.setRecipientPhone(dto.getRecipientPhone());
        address.setAddress(dto.getAddress());
        address.setCity(dto.getCity());
        address.setState(dto.getState());
        address.setPincode(dto.getPincode());
        address.setAddressType(dto.getAddressType());
        
        // If this is set as default, unset others
        if (Boolean.TRUE.equals(dto.getIsDefault())) {
            resetDefaultAddresses(user, dto.getAddressType());
            address.setIsDefault(true);
        } else {
            address.setIsDefault(false);
        }

        address.setCreatedAt(LocalDateTime.now());
        SavedAddress saved = addressRepository.save(address);
        return convertToDTO(saved);
    }

    /**
     * Get all saved addresses for a user
     */
    public List<SavedAddressDTO> getUserAddresses(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return addressRepository.findByUser(user)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get addresses by type (PICKUP or DELIVERY)
     */
    public List<SavedAddressDTO> getAddressesByType(String userEmail, String addressType) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return addressRepository.findByUserAndAddressType(user, addressType)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get default address for a type
     */
    public SavedAddressDTO getDefaultAddress(String userEmail, String addressType) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return addressRepository.findByUserAndIsDefault(user, true)
                .filter(addr -> addr.getAddressType().equals(addressType))
                .map(this::convertToDTO)
                .orElse(null);
    }

    /**
     * Update a saved address
     */
    public SavedAddressDTO updateAddress(Long addressId, SavedAddressDTO dto, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SavedAddress address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));

        if (!address.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized");
        }

        address.setLabel(dto.getLabel());
        address.setRecipientName(dto.getRecipientName());
        address.setRecipientPhone(dto.getRecipientPhone());
        address.setAddress(dto.getAddress());
        address.setCity(dto.getCity());
        address.setState(dto.getState());
        address.setPincode(dto.getPincode());

        if (Boolean.TRUE.equals(dto.getIsDefault())) {
            resetDefaultAddresses(user, address.getAddressType());
            address.setIsDefault(true);
        }

        SavedAddress updated = addressRepository.save(address);
        return convertToDTO(updated);
    }

    /**
     * Delete a saved address
     */
    public void deleteAddress(Long addressId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SavedAddress address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));

        if (!address.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized");
        }

        addressRepository.deleteById(addressId);
    }

    private void resetDefaultAddresses(User user, String addressType) {
        addressRepository.findByUserAndAddressType(user, addressType)
                .stream()
                .filter(SavedAddress::getIsDefault)
                .forEach(addr -> {
                    addr.setIsDefault(false);
                    addressRepository.save(addr);
                });
    }

    private SavedAddressDTO convertToDTO(SavedAddress address) {
        SavedAddressDTO dto = new SavedAddressDTO();
        dto.setAddressId(address.getAddressId());
        dto.setLabel(address.getLabel());
        dto.setRecipientName(address.getRecipientName());
        dto.setRecipientPhone(address.getRecipientPhone());
        dto.setAddress(address.getAddress());
        dto.setCity(address.getCity());
        dto.setState(address.getState());
        dto.setPincode(address.getPincode());
        dto.setAddressType(address.getAddressType());
        dto.setIsDefault(address.getIsDefault());
        return dto;
    }
}
