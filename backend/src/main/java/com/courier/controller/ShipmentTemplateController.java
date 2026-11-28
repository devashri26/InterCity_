package com.courier.controller;

import com.courier.dto.ShipmentTemplateDTO;
import com.courier.service.ShipmentTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/**
 * C13. Saved Shipment Templates
 * API endpoints for managing shipment templates
 */
@RestController
@RequestMapping("/api/templates")
@CrossOrigin(origins = "*")
public class ShipmentTemplateController {

    @Autowired private ShipmentTemplateService templateService;

    /**
     * Create a new shipment template
     */
    @PostMapping("/create")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ShipmentTemplateDTO> createTemplate(
            @RequestBody ShipmentTemplateDTO dto,
            Principal principal
    ) {
        ShipmentTemplateDTO created = templateService.createTemplate(dto, principal.getName());
        return ResponseEntity.ok(created);
    }

    /**
     * Get all templates for logged-in user
     */
    @GetMapping("/my-templates")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<ShipmentTemplateDTO>> getMyTemplates(Principal principal) {
        List<ShipmentTemplateDTO> templates = templateService.getUserTemplates(principal.getName());
        return ResponseEntity.ok(templates);
    }

    /**
     * Get a specific template by ID
     */
    @GetMapping("/{templateId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ShipmentTemplateDTO> getTemplate(@PathVariable Long templateId, Principal principal) {
        ShipmentTemplateDTO template = templateService.getTemplateById(templateId, principal.getName());
        return ResponseEntity.ok(template);
    }

    /**
     * Update a template
     */
    @PutMapping("/{templateId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ShipmentTemplateDTO> updateTemplate(
            @PathVariable Long templateId,
            @RequestBody ShipmentTemplateDTO dto,
            Principal principal
    ) {
        ShipmentTemplateDTO updated = templateService.updateTemplate(templateId, dto, principal.getName());
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete a template
     */
    @DeleteMapping("/{templateId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Void> deleteTemplate(@PathVariable Long templateId, Principal principal) {
        templateService.deleteTemplate(templateId, principal.getName());
        return ResponseEntity.ok().build();
    }
}
