package com.courier.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.courier.dto.EtaPredictionResponse;
import com.courier.model.Courier;
import com.courier.model.TrackingHistory;
import com.courier.repository.CourierRepository;
import com.courier.repository.TrackingRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class GeminiAiService {

    @Value("${gemini.api.key:demo_gemini_api_key}")
    private String geminiApiKey;

    @Value("${gemini.api.model:gemini-1.5-flash}")
    private String geminiModel;

    @Autowired private CourierRepository courierRepository;
    @Autowired private TrackingRepository trackingRepository;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(6))
            .build();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public EtaPredictionResponse predictEta(String trackingId) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found: " + trackingId));

        double distance = courier.getDistance() != null ? courier.getDistance() : 10.0;
        String speed = courier.getDeliverySpeed() != null ? courier.getDeliverySpeed() : "STANDARD";
        String pickup = courier.getPickupAddress() != null ? courier.getPickupAddress() : "Pickup Hub";
        String destination = courier.getDestination() != null ? courier.getDestination() : "Delivery Destination";

        LocalDateTime now = LocalDateTime.now();
        int hour = now.getHour();
        boolean isPeak = (hour >= 8 && hour < 11) || (hour >= 17 && hour < 21);

        // Attempt Gemini API call if a real key is present
        if (geminiApiKey != null && !geminiApiKey.trim().isEmpty() && !geminiApiKey.startsWith("demo_") && !geminiApiKey.equals("YOUR_GEMINI_API_KEY")) {
            try {
                String prompt = String.format(
                    "You are an AI logistics engine for on-demand courier deliveries in India. "
                    + "Analyze these delivery parameters:\n"
                    + "- Pickup: %s\n"
                    + "- Destination: %s\n"
                    + "- Distance: %.1f km\n"
                    + "- Delivery Speed: %s\n"
                    + "- Time of day: %02d:00 (Peak rush hour: %s)\n\n"
                    + "Return strictly valid JSON without markdown formatting with fields:\n"
                    + "{\"predictedMinutes\": <int>, \"confidence\": \"HIGH\"|\"MEDIUM\", \"trafficCondition\": \"<short phrase>\", \"weatherAdvisory\": \"<short phrase>\", \"aiInsights\": \"<1-2 sentences>\"}",
                    pickup, destination, distance, speed, hour, isPeak ? "YES" : "NO"
                );

                String requestBody = objectMapper.writeValueAsString(Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt))))
                ));

                String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .header("Content-Type", "application/json")
                        .header("x-goog-api-key", geminiApiKey)
                        .timeout(Duration.ofSeconds(8))
                        .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() == 200) {
                    JsonNode root = objectMapper.readTree(resp.body());
                    String candidateText = root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
                    String cleanJson = candidateText.replaceAll("```json", "").replaceAll("```", "").trim();
                    JsonNode parsed = objectMapper.readTree(cleanJson);

                    EtaPredictionResponse eta = new EtaPredictionResponse();
                    eta.setTrackingId(trackingId);
                    int mins = parsed.path("predictedMinutes").asInt(45);
                    eta.setPredictedMinutes(mins);
                    eta.setEstimatedArrival(now.plusMinutes(mins).format(DateTimeFormatter.ofPattern("hh:mm a, dd MMM")));
                    eta.setConfidence(parsed.path("confidence").asText("HIGH"));
                    eta.setTrafficCondition(parsed.path("trafficCondition").asText(isPeak ? "Moderate Peak Traffic" : "Smooth Traffic Flow"));
                    eta.setWeatherAdvisory(parsed.path("weatherAdvisory").asText("Clear Skies, Optimal Driving Conditions"));
                    eta.setAiInsights(parsed.path("aiInsights").asText("Gemini AI estimated route efficiency factoring distance and transit conditions."));
                    eta.setAiGenerated(true);
                    return eta;
                }
            } catch (Exception e) {
                System.err.println("[GeminiAiService] API call failed, using intelligent heuristic fallback: " + e.getMessage());
            }
        }

        // Intelligent Fallback Prediction Formula
        // Base travel speed ~22 km/h city average
        double baseMinutes = (distance / 22.0) * 60.0;
        if (isPeak) baseMinutes *= 1.30; // 30% traffic delay
        if ("EXPRESS".equalsIgnoreCase(speed)) baseMinutes *= 0.70; // 30% faster priority routing
        else if ("SAME_DAY".equalsIgnoreCase(speed)) baseMinutes *= 0.85;

        // Handling buffer: 15 mins for pickup & dropoff verification
        int finalMins = (int) Math.max(20, Math.round(baseMinutes + 15));

        EtaPredictionResponse eta = new EtaPredictionResponse();
        eta.setTrackingId(trackingId);
        eta.setPredictedMinutes(finalMins);
        eta.setEstimatedArrival(now.plusMinutes(finalMins).format(DateTimeFormatter.ofPattern("hh:mm a, dd MMM")));
        eta.setConfidence(isPeak ? "MEDIUM" : "HIGH");
        eta.setTrafficCondition(isPeak ? "Peak Rush Hour Surge (~25% delay)" : "Normal Urban Traffic Flow");
        eta.setWeatherAdvisory("Clear & Dry conditions reported along delivery corridor.");
        eta.setAiInsights(String.format("Calculated for %.1f km with %s priority dispatch and urban transit weighting.", distance, speed));
        eta.setAiGenerated(false);
        return eta;
    }

    public Map<String, String> chatWithAssistant(String trackingId, String userMessage) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Courier not found: " + trackingId));

        List<TrackingHistory> history = trackingRepository.findByTrackingIdOrderByTimestampAsc(trackingId);
        String lastHistory = history.isEmpty() ? "No scans yet" : history.get(history.size() - 1).getLocation();
        String agentName = courier.getAssignedAgent() != null ? courier.getAssignedAgent().getName() : "Assigning soon";

        String context = String.format(
            "Parcel: %s, Status: %s, Pickup: %s, Destination: %s, Assigned Agent: %s, Last Known Location: %s, Price: ₹%.1f.",
            trackingId, courier.getStatus(), courier.getPickupAddress(), courier.getDestination(), agentName, lastHistory, courier.getPrice()
        );

        if (geminiApiKey != null && !geminiApiKey.trim().isEmpty() && !geminiApiKey.startsWith("demo_") && !geminiApiKey.equals("YOUR_GEMINI_API_KEY")) {
            try {
                String prompt = String.format(
                    "You are 'Intercity AI Assistant', a helpful customer support bot for an on-demand courier platform. "
                    + "The user is asking about their parcel.\n"
                    + "Parcel Details: %s\n"
                    + "User asks: \"%s\"\n\n"
                    + "Provide a friendly, helpful, concise answer (under 3 sentences).",
                    context, userMessage
                );

                String requestBody = objectMapper.writeValueAsString(Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt))))
                ));

                String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .header("Content-Type", "application/json")
                        .header("x-goog-api-key", geminiApiKey)
                        .timeout(Duration.ofSeconds(8))
                        .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() == 200) {
                    JsonNode root = objectMapper.readTree(resp.body());
                    String candidateText = root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
                    return Map.of("reply", candidateText.trim());
                }
            } catch (Exception e) {
                System.err.println("[GeminiAiService] Chat API error: " + e.getMessage());
            }
        }

        // Smart Heuristic Chatbot Fallback
        String lower = userMessage.toLowerCase();
        String reply;
        if (lower.contains("where") || lower.contains("location") || lower.contains("status")) {
            reply = String.format("Your parcel %s is currently '%s' at %s.", trackingId, courier.getStatus().name().replace('_', ' '), lastHistory);
        } else if (lower.contains("agent") || lower.contains("courier") || lower.contains("driver") || lower.contains("who")) {
            reply = String.format("Your delivery partner is %s. You can also reach them through the in-app chat or voice call.", agentName);
        } else if (lower.contains("when") || lower.contains("time") || lower.contains("arrive") || lower.contains("eta")) {
            reply = String.format("Estimated delivery is expected within 35-45 minutes. Route status: %s.", courier.getStatus());
        } else if (lower.contains("otp") || lower.contains("verify")) {
            reply = "You will receive a 4-digit Delivery OTP and a QR Code once your courier partner marks the parcel 'Out for Delivery'.";
        } else {
            reply = String.format("Hello! Your parcel %s is currently %s on its way to %s. Let me know if you need help with tracking or contact details!",
                    trackingId, courier.getStatus(), courier.getDestination());
        }

        return Map.of("reply", reply);
    }
}
