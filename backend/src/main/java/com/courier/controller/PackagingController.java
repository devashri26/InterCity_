package com.courier.controller;

import com.courier.dto.PackagingMaterialDTO;
import com.courier.dto.PackagingOrderRequest;
import com.courier.model.PackagingOrder;
import com.courier.service.PackagingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/**
 * C11. Packaging Shop Add-on
 * API endpoints for managing packaging materials and orders
 */
@RestController
@RequestMapping("/api/packaging")
@CrossOrigin(origins = "*")
public class PackagingController {

    @Autowired private PackagingService packagingService;

    /**
     * Get all available packaging materials
     */
    @GetMapping("/materials")
    public ResponseEntity<List<PackagingMaterialDTO>> getAvailableMaterials() {
        List<PackagingMaterialDTO> materials = packagingService.getAvailableMaterials();
        return ResponseEntity.ok(materials);
    }

    /**
     * Order packaging material(s)
     */
    @PostMapping("/order")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<PackagingOrder> orderPackagingMaterial(
            @RequestBody PackagingOrderRequest request,
            Principal principal
    ) {
        PackagingOrder order = packagingService.orderPackagingMaterial(request, principal.getName());
        return ResponseEntity.ok(order);
    }

    /**
     * Get packaging orders for a courier
     */
    @GetMapping("/courier/{courierId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    public ResponseEntity<List<PackagingOrder>> getCourierPackagingOrders(@PathVariable Long courierId) {
        List<PackagingOrder> orders = packagingService.getCourierPackagingOrders(courierId);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get my packaging orders
     */
    @GetMapping("/my-orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<PackagingOrder>> getMyPackagingOrders(Principal principal) {
        List<PackagingOrder> orders = packagingService.getCustomerPackagingOrders(principal.getName());
        return ResponseEntity.ok(orders);
    }

    /**
     * Calculate total packaging cost for a courier
     */
    @GetMapping("/cost/{courierId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    public ResponseEntity<Double> getPackagingCost(@PathVariable Long courierId) {
        Double cost = packagingService.calculatePackagingCost(courierId);
        return ResponseEntity.ok(cost);
    }
}
