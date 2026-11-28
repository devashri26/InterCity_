package com.courier.service;

import com.courier.dto.PackagingMaterialDTO;
import com.courier.dto.PackagingOrderRequest;
import com.courier.model.Courier;
import com.courier.model.PackagingMaterial;
import com.courier.model.PackagingOrder;
import com.courier.model.User;
import com.courier.repository.CourierRepository;
import com.courier.repository.PackagingMaterialRepository;
import com.courier.repository.PackagingOrderRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * C11. Packaging Shop Add-on
 * Service for managing packaging materials and orders
 */
@Service
public class PackagingService {

    @Autowired private PackagingMaterialRepository materialRepository;
    @Autowired private PackagingOrderRepository orderRepository;
    @Autowired private CourierRepository courierRepository;
    @Autowired private UserRepository userRepository;

    /**
     * Get all available packaging materials
     */
    public List<PackagingMaterialDTO> getAvailableMaterials() {
        return materialRepository.findByIsAvailableTrue()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Order packaging material(s) for a courier or standalone
     */
    public PackagingOrder orderPackagingMaterial(PackagingOrderRequest request, String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PackagingMaterial material = materialRepository.findById(request.getMaterialId())
                .orElseThrow(() -> new RuntimeException("Material not found"));

        // Check stock
        if (material.getStockQuantity() < request.getQuantity()) {
            throw new RuntimeException("Insufficient stock available");
        }

        PackagingOrder order = new PackagingOrder();
        
        // If courier ID provided, link to courier
        if (request.getCourierId() != null) {
            Courier courier = courierRepository.findById(request.getCourierId())
                    .orElseThrow(() -> new RuntimeException("Courier not found"));
            order.setCourier(courier);
        }

        order.setCustomer(customer);
        order.setMaterial(material);
        order.setQuantity(request.getQuantity());
        order.setPricePerUnit(material.getPrice());
        order.setTotalPrice(material.getPrice() * request.getQuantity());
        order.setCreatedAt(LocalDateTime.now());

        // Deduct from stock
        material.setStockQuantity(material.getStockQuantity() - request.getQuantity());
        if (material.getStockQuantity() == 0) {
            material.setIsAvailable(false);
        }
        materialRepository.save(material);

        return orderRepository.save(order);
    }

    /**
     * Get packaging orders for a courier
     */
    public List<PackagingOrder> getCourierPackagingOrders(Long courierId) {
        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new RuntimeException("Courier not found"));

        return orderRepository.findByCourier(courier);
    }

    /**
     * Get packaging orders for a customer
     */
    public List<PackagingOrder> getCustomerPackagingOrders(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return orderRepository.findByCustomer(customer);
    }

    /**
     * Calculate total packaging cost for a courier
     */
    public Double calculatePackagingCost(Long courierId) {
        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new RuntimeException("Courier not found"));

        return orderRepository.findByCourier(courier)
                .stream()
                .mapToDouble(PackagingOrder::getTotalPrice)
                .sum();
    }

    private PackagingMaterialDTO convertToDTO(PackagingMaterial material) {
        PackagingMaterialDTO dto = new PackagingMaterialDTO();
        dto.setMaterialId(material.getMaterialId());
        dto.setName(material.getName());
        dto.setDescription(material.getDescription());
        dto.setSize(material.getSize());
        dto.setPrice(material.getPrice());
        dto.setStockQuantity(material.getStockQuantity());
        dto.setIsAvailable(material.getIsAvailable());
        return dto;
    }
}
