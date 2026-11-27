package com.courier.controller;

import com.courier.dto.UserProfileDTO;
import com.courier.model.Courier;
import com.courier.model.TrackingHistory;
import com.courier.model.User;
import com.courier.repository.ChatRepository;
import com.courier.repository.CourierRepository;
import com.courier.repository.DeliveryAgentRepository;
import com.courier.repository.TrackingRepository;
import com.courier.repository.UserRepository;
import com.courier.service.CourierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired private UserRepository userRepository;
    @Autowired private CourierRepository courierRepository;
    @Autowired private TrackingRepository trackingRepository;
    @Autowired private ChatRepository chatRepository;
    @Autowired private DeliveryAgentRepository deliveryAgentRepository;
    @Autowired private CourierService courierService;
    @Autowired private com.courier.service.SmartDispatchService smartDispatchService;
    @Autowired private PasswordEncoder passwordEncoder;

    // ── DASHBOARD STATS ──────────────────────────────────────────────────────

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        List<User> users = userRepository.findAll();
        List<Courier> couriers = courierRepository.findAll();

        long totalUsers     = users.stream().filter(u -> u.getRole() == User.Role.CUSTOMER).count();
        long totalAgents    = users.stream().filter(u -> u.getRole() == User.Role.DELIVERY_AGENT).count();
        long totalCouriers  = couriers.size();
        long delivered      = couriers.stream().filter(c -> c.getStatus() == Courier.CourierStatus.DELIVERED).count();
        long active         = couriers.stream().filter(c -> c.getStatus() != Courier.CourierStatus.DELIVERED).count();
        long pending        = couriers.stream().filter(c -> c.getStatus() == Courier.CourierStatus.BOOKED).count();
        double revenue      = couriers.stream()
                                .filter(c -> "PAID".equals(c.getPaymentStatus()))
                                .mapToDouble(c -> c.getPrice() != null ? c.getPrice() : 0)
                                .sum();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalAgents", totalAgents);
        stats.put("totalCouriers", totalCouriers);
        stats.put("delivered", delivered);
        stats.put("active", active);
        stats.put("pending", pending);
        stats.put("revenue", revenue);
        return ResponseEntity.ok(stats);
    }

    // ── USER MANAGEMENT ──────────────────────────────────────────────────────

    @GetMapping("/users")
    public ResponseEntity<List<UserProfileDTO>> getAllUsers() {
        return ResponseEntity.ok(
            userRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList())
        );
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(u -> ResponseEntity.ok(toDTO(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserProfileDTO dto) {
        return userRepository.findById(id).map(u -> {
            if (dto.getName() != null)          u.setName(dto.getName());
            if (dto.getPhone() != null)         u.setPhone(dto.getPhone());
            if (dto.getAddress() != null)       u.setAddress(dto.getAddress());
            if (dto.getCity() != null)          u.setCity(dto.getCity());
            if (dto.getState() != null)         u.setState(dto.getState());
            if (dto.getPincode() != null)       u.setPincode(dto.getPincode());
            if (dto.getGender() != null)        u.setGender(dto.getGender());
            if (dto.getVehicleType() != null)   u.setVehicleType(dto.getVehicleType());
            if (dto.getVehicleNumber() != null) u.setVehicleNumber(dto.getVehicleNumber());
            if (dto.getLicenseNumber() != null) u.setLicenseNumber(dto.getLicenseNumber());
            if (dto.getAgentZone() != null)     u.setAgentZone(dto.getAgentZone());
            if (dto.getRole() != null) {
                try { u.setRole(User.Role.valueOf(dto.getRole())); } catch (Exception ignored) {}
            }
            u.setUpdatedAt(LocalDateTime.now());
            userRepository.save(u);
            return ResponseEntity.ok(toDTO(u));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            // 1. Delete chat messages sent by this user
            chatRepository.findBySender(user).forEach(chatRepository::delete);

            // 2. Handle couriers where user is the sender — nullify or delete
            List<Courier> sentCouriers = courierRepository.findBySender(user);
            for (Courier c : sentCouriers) {
                // Delete tracking history for each courier
                trackingRepository.findByTrackingIdOrderByTimestampAsc(c.getTrackingId())
                        .forEach(trackingRepository::delete);
                courierRepository.delete(c);
            }

            // 3. Nullify assignedAgent on couriers assigned to this user (don't delete those couriers)
            List<Courier> assignedCouriers = courierRepository.findByAssignedAgent(user);
            for (Courier c : assignedCouriers) {
                c.setAssignedAgent(null);
                courierRepository.save(c);
            }

            // 4. Delete DeliveryAgent record if exists
            deliveryAgentRepository.findByUser(user).ifPresent(deliveryAgentRepository::delete);

            // 5. Finally delete the user
            userRepository.delete(user);

            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{id}/reset-password")
    public ResponseEntity<?> resetUserPassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return userRepository.findById(id).map(u -> {
            String newPw = body.getOrDefault("newPassword", "Admin@1234");
            u.setPassword(passwordEncoder.encode(newPw));
            u.setUpdatedAt(LocalDateTime.now());
            userRepository.save(u);
            return ResponseEntity.ok(Map.of("message", "Password reset successfully"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── COURIER MANAGEMENT ───────────────────────────────────────────────────

    @GetMapping("/couriers")
    public ResponseEntity<List<Courier>> getAllCouriers() {
        return ResponseEntity.ok(courierRepository.findAll());
    }

    @PutMapping("/couriers/{trackingId}/status")
    public ResponseEntity<?> updateCourierStatus(
            @PathVariable String trackingId,
            @RequestBody Map<String, String> body) {
        try {
            Courier c = courierService.updateStatus(trackingId, body.get("status"), body.getOrDefault("location", "Admin Update"));
            return ResponseEntity.ok(c);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/couriers/{trackingId}/assign")
    public ResponseEntity<?> assignAgent(
            @PathVariable String trackingId,
            @RequestBody Map<String, Object> body) {
        try {
            Long agentId = Long.valueOf(body.get("agentId").toString());
            Courier courier = courierService.getByTrackingId(trackingId);
            User agent = userRepository.findById(agentId)
                    .orElseThrow(() -> new RuntimeException("Agent not found"));
            courier.setAssignedAgent(agent);
            courierRepository.save(courier);
            return ResponseEntity.ok(Map.of("message", "Agent assigned successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/couriers/{trackingId}/smart-recommendations")
    public ResponseEntity<?> getSmartRecommendations(@PathVariable String trackingId) {
        try {
            return ResponseEntity.ok(smartDispatchService.getRecommendations(trackingId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/couriers/{trackingId}/smart-auto-assign")
    public ResponseEntity<?> smartAutoAssign(@PathVariable String trackingId) {
        try {
            return ResponseEntity.ok(smartDispatchService.autoAssign(trackingId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/couriers/{trackingId}")
    public ResponseEntity<?> deleteCourier(@PathVariable String trackingId) {
        return courierRepository.findByTrackingId(trackingId).map(c -> {
            courierRepository.delete(c);
            return ResponseEntity.ok(Map.of("message", "Courier deleted"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── TRACKING HISTORY ─────────────────────────────────────────────────────

    @GetMapping("/couriers/{trackingId}/history")
    public ResponseEntity<?> getTrackingHistory(@PathVariable String trackingId) {
        return ResponseEntity.ok(trackingRepository.findByTrackingIdOrderByTimestampAsc(trackingId));
    }

    // ── ANALYTICS ────────────────────────────────────────────────────────────

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        List<Courier> couriers = courierRepository.findAll();

        // Status breakdown
        Map<String, Long> statusBreakdown = couriers.stream()
                .collect(Collectors.groupingBy(c -> c.getStatus().name(), Collectors.counting()));

        // Payment breakdown
        Map<String, Long> paymentBreakdown = couriers.stream()
                .collect(Collectors.groupingBy(
                        c -> c.getPaymentStatus() != null ? c.getPaymentStatus() : "UNKNOWN",
                        Collectors.counting()));

        // Revenue by month (last 6 months)
        Map<String, Double> revenueByMonth = new LinkedHashMap<>();
        LocalDateTime now = LocalDateTime.now();
        for (int i = 5; i >= 0; i--) {
            LocalDateTime month = now.minusMonths(i);
            String key = month.getMonth().name().substring(0, 3) + " " + month.getYear();
            double rev = couriers.stream()
                    .filter(c -> "PAID".equals(c.getPaymentStatus())
                            && c.getCreatedAt() != null
                            && c.getCreatedAt().getMonth() == month.getMonth()
                            && c.getCreatedAt().getYear() == month.getYear())
                    .mapToDouble(c -> c.getPrice() != null ? c.getPrice() : 0)
                    .sum();
            revenueByMonth.put(key, rev);
        }

        // Top destinations
        Map<String, Long> topDestinations = couriers.stream()
                .filter(c -> c.getDestination() != null)
                .collect(Collectors.groupingBy(Courier::getDestination, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new));

        Map<String, Object> analytics = new LinkedHashMap<>();
        analytics.put("statusBreakdown", statusBreakdown);
        analytics.put("paymentBreakdown", paymentBreakdown);
        analytics.put("revenueByMonth", revenueByMonth);
        analytics.put("topDestinations", topDestinations);
        return ResponseEntity.ok(analytics);
    }

    // ── HELPERS ──────────────────────────────────────────────────────────────

    private UserProfileDTO toDTO(User u) {
        UserProfileDTO dto = new UserProfileDTO();
        dto.setUserId(u.getUserId());
        dto.setName(u.getName());
        dto.setEmail(u.getEmail());
        dto.setPhone(u.getPhone());
        dto.setAlternatePhone(u.getAlternatePhone());
        dto.setAddress(u.getAddress());
        dto.setCity(u.getCity());
        dto.setState(u.getState());
        dto.setPincode(u.getPincode());
        dto.setGender(u.getGender());
        dto.setDateOfBirth(u.getDateOfBirth());
        dto.setRole(u.getRole().name());
        dto.setVehicleType(u.getVehicleType());
        dto.setVehicleNumber(u.getVehicleNumber());
        dto.setLicenseNumber(u.getLicenseNumber());
        dto.setAgentZone(u.getAgentZone());
        dto.setCreatedAt(u.getCreatedAt());
        return dto;
    }
}
