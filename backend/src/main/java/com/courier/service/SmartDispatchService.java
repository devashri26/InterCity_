package com.courier.service;

import java.util.*;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.courier.dto.AgentRecommendationDTO;
import com.courier.model.Courier;
import com.courier.model.TrackingHistory;
import com.courier.model.User;
import com.courier.repository.CourierRepository;
import com.courier.repository.TrackingRepository;
import com.courier.repository.UserRepository;

@Service
public class SmartDispatchService {

    @Autowired private UserRepository userRepository;
    @Autowired private CourierRepository courierRepository;
    @Autowired private TrackingRepository trackingRepository;

    // Haversine formula to compute great-circle distance between two GPS coordinates in kilometers
    public static double haversine(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth radius in km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c * 10.0) / 10.0;
    }

    public List<AgentRecommendationDTO> getRecommendations(String trackingId) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found: " + trackingId));

        List<User> agents = userRepository.findByRole(User.Role.DELIVERY_AGENT);
        if (agents.isEmpty()) {
            return Collections.emptyList();
        }

        // Base coordinates for dispatch hub (Default: Pune center 18.5204, 73.8567)
        double baseLat = 18.5204;
        double baseLon = 73.8567;

        // Hash-based deterministic coordinate jitter for courier pickup location
        int pickupHash = Math.abs((courier.getPickupAddress() != null ? courier.getPickupAddress() : "Hub").hashCode());
        double pickupLat = baseLat + ((pickupHash % 100) - 50) * 0.0015;
        double pickupLon = baseLon + (((pickupHash / 100) % 100) - 50) * 0.0015;

        List<AgentRecommendationDTO> list = new ArrayList<>();

        for (User agent : agents) {
            AgentRecommendationDTO dto = new AgentRecommendationDTO();
            dto.setUserId(agent.getUserId());
            dto.setName(agent.getName());
            dto.setEmail(agent.getEmail());
            dto.setPhone(agent.getPhone());
            dto.setVehicleType(agent.getVehicleType() != null ? agent.getVehicleType() : "Bike");
            dto.setAgentZone(agent.getAgentZone() != null ? agent.getAgentZone() : (agent.getCity() != null ? agent.getCity() : "Central Zone"));

            // Consistent agent location based on agent id
            int agentHash = Math.abs((agent.getEmail() + agent.getUserId()).hashCode());
            double agentLat = baseLat + ((agentHash % 120) - 60) * 0.0018;
            double agentLon = baseLon + (((agentHash / 120) % 120) - 60) * 0.0018;

            double distanceKm = haversine(pickupLat, pickupLon, agentLat, agentLon);
            if (distanceKm < 0.5) distanceKm = 0.8;
            dto.setDistanceKm(distanceKm);

            // Active deliveries count
            long activeOrders = courierRepository.countByAssignedAgentAndStatusNot(agent, Courier.CourierStatus.DELIVERED);
            dto.setActiveDeliveries((int) activeOrders);

            // Default driver rating
            double rating = 4.5 + ((agentHash % 5) * 0.1);
            if (rating > 5.0) rating = 4.9;
            dto.setRating(Math.round(rating * 10.0) / 10.0);

            // Compute smart composite score (0 - 100)
            // 1. Proximity score: 50% weight (Closer is better, max 15km)
            double proximityScore = Math.max(10.0, 100.0 - (distanceKm * 6.0));

            // 2. Workload score: 30% weight (Fewer active deliveries is better)
            double workloadScore = Math.max(10.0, 100.0 - (activeOrders * 25.0));

            // 3. Rating score: 20% weight
            double ratingScore = (rating / 5.0) * 100.0;

            // Vehicle compatibility bonus
            double bonus = 0.0;
            if (courier.getWeight() != null && courier.getWeight() > 5.0 && ("Van".equalsIgnoreCase(dto.getVehicleType()) || "Car".equalsIgnoreCase(dto.getVehicleType()))) {
                bonus += 5.0;
            }
            if (Boolean.TRUE.equals(courier.getIsFragile()) && ("Van".equalsIgnoreCase(dto.getVehicleType()) || "Car".equalsIgnoreCase(dto.getVehicleType()))) {
                bonus += 5.0;
            }

            int finalScore = (int) Math.min(99, Math.round((proximityScore * 0.50) + (workloadScore * 0.30) + (ratingScore * 0.20) + bonus));
            dto.setMatchScore(finalScore);

            String reason = String.format("%.1f km away • %d active order(s) • %s • ★ %.1f",
                    distanceKm, activeOrders, dto.getVehicleType(), dto.getRating());
            dto.setMatchReason(reason);

            list.add(dto);
        }

        // Sort by matchScore descending
        list.sort(Comparator.comparingInt(AgentRecommendationDTO::getMatchScore).reversed());
        return list;
    }

    public AgentRecommendationDTO autoAssign(String trackingId) {
        List<AgentRecommendationDTO> recs = getRecommendations(trackingId);
        if (recs.isEmpty()) {
            throw new RuntimeException("No registered delivery agents available for assignment.");
        }

        AgentRecommendationDTO optimalAgent = recs.get(0);
        User agent = userRepository.findById(optimalAgent.getUserId())
                .orElseThrow(() -> new RuntimeException("Selected agent not found: " + optimalAgent.getUserId()));

        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found: " + trackingId));

        courier.setAssignedAgent(agent);
        courierRepository.save(courier);

        // Record dispatch history
        TrackingHistory history = new TrackingHistory();
        history.setTrackingId(trackingId);
        history.setLocation("Smart Dispatch: Assigned to " + agent.getName() + " (" + optimalAgent.getMatchScore() + "% match)");
        history.setStatus(courier.getStatus());
        trackingRepository.save(history);

        return optimalAgent;
    }
}
