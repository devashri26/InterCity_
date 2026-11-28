package com.courier.service;

import com.courier.dto.ShipmentTemplateDTO;
import com.courier.model.ShipmentTemplate;
import com.courier.model.User;
import com.courier.repository.ShipmentTemplateRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * C13. Saved Shipment Templates
 * Service for managing saved shipment templates for quick rebooking
 */
@Service
public class ShipmentTemplateService {

    @Autowired private ShipmentTemplateRepository templateRepository;
    @Autowired private UserRepository userRepository;

    /**
     * Create and save a new shipment template
     */
    public ShipmentTemplateDTO createTemplate(ShipmentTemplateDTO dto, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ShipmentTemplate template = new ShipmentTemplate();
        populateTemplateFromDTO(template, dto);
        template.setUser(user);
        template.setCreatedAt(LocalDateTime.now());
        template.setUpdatedAt(LocalDateTime.now());

        ShipmentTemplate saved = templateRepository.save(template);
        return convertToDTO(saved);
    }

    /**
     * Get all templates for a user
     */
    public List<ShipmentTemplateDTO> getUserTemplates(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return templateRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get a specific template by ID
     */
    public ShipmentTemplateDTO getTemplateById(Long templateId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ShipmentTemplate template = templateRepository.findById(templateId)
                .orElseThrow(() -> new RuntimeException("Template not found"));

        if (!template.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized");
        }

        return convertToDTO(template);
    }

    /**
     * Update an existing template
     */
    public ShipmentTemplateDTO updateTemplate(Long templateId, ShipmentTemplateDTO dto, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ShipmentTemplate template = templateRepository.findById(templateId)
                .orElseThrow(() -> new RuntimeException("Template not found"));

        if (!template.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized");
        }

        populateTemplateFromDTO(template, dto);
        template.setUpdatedAt(LocalDateTime.now());

        ShipmentTemplate updated = templateRepository.save(template);
        return convertToDTO(updated);
    }

    /**
     * Delete a template
     */
    public void deleteTemplate(Long templateId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ShipmentTemplate template = templateRepository.findById(templateId)
                .orElseThrow(() -> new RuntimeException("Template not found"));

        if (!template.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized");
        }

        templateRepository.deleteById(templateId);
    }

    private void populateTemplateFromDTO(ShipmentTemplate template, ShipmentTemplateDTO dto) {
        template.setTemplateName(dto.getTemplateName());
        template.setDescription(dto.getDescription());
        template.setPickupAddress(dto.getPickupAddress());
        template.setPickupCity(dto.getPickupCity());
        template.setPickupState(dto.getPickupState());
        template.setPickupPincode(dto.getPickupPincode());
        template.setRecipientName(dto.getRecipientName());
        template.setRecipientPhone(dto.getRecipientPhone());
        template.setDeliveryAddress(dto.getDeliveryAddress());
        template.setDeliveryCity(dto.getDeliveryCity());
        template.setDeliveryState(dto.getDeliveryState());
        template.setDeliveryPincode(dto.getDeliveryPincode());
        template.setParcelType(dto.getParcelType());
        template.setWeight(dto.getWeight());
        template.setLength(dto.getLength());
        template.setWidth(dto.getWidth());
        template.setHeight(dto.getHeight());
        template.setIsFragile(dto.getIsFragile());
        template.setRequiresInsurance(dto.getRequiresInsurance());
        template.setDeliveryPreferences(dto.getDeliveryPreferences());
    }

    private ShipmentTemplateDTO convertToDTO(ShipmentTemplate template) {
        ShipmentTemplateDTO dto = new ShipmentTemplateDTO();
        dto.setTemplateId(template.getTemplateId());
        dto.setTemplateName(template.getTemplateName());
        dto.setDescription(template.getDescription());
        dto.setPickupAddress(template.getPickupAddress());
        dto.setPickupCity(template.getPickupCity());
        dto.setPickupState(template.getPickupState());
        dto.setPickupPincode(template.getPickupPincode());
        dto.setRecipientName(template.getRecipientName());
        dto.setRecipientPhone(template.getRecipientPhone());
        dto.setDeliveryAddress(template.getDeliveryAddress());
        dto.setDeliveryCity(template.getDeliveryCity());
        dto.setDeliveryState(template.getDeliveryState());
        dto.setDeliveryPincode(template.getDeliveryPincode());
        dto.setParcelType(template.getParcelType());
        dto.setWeight(template.getWeight());
        dto.setLength(template.getLength());
        dto.setWidth(template.getWidth());
        dto.setHeight(template.getHeight());
        dto.setIsFragile(template.getIsFragile());
        dto.setRequiresInsurance(template.getRequiresInsurance());
        dto.setDeliveryPreferences(template.getDeliveryPreferences());
        return dto;
    }
}
