package com.courier.config;

import com.courier.model.Courier;
import com.courier.repository.CourierRepository;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.security.Principal;
import com.courier.model.User;

@Component
public class JwtStompChannelInterceptor implements ChannelInterceptor {

    private static final Logger log = LoggerFactory.getLogger(JwtStompChannelInterceptor.class);
    private static final String SESSION_EMAIL_KEY = "jwtEmail";

    @Autowired private JwtUtil jwtUtil;
    @Autowired private UserDetailsService userDetailsService;
    @Autowired private CourierRepository courierRepository;
    @Autowired private UserRepository userRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);
        StompCommand command = accessor.getCommand();

        // Authenticate for every frame if Authorization is provided.
        // Some STOMP implementations don't attach principal for SEND frames reliably,
        // so we fall back to native Authorization header when present.
        String authHeader = firstNativeHeaderIgnoreCase(accessor, "Authorization");
        if (authHeader != null && !authHeader.isBlank()) {
            String token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
            boolean validated = jwtUtil.validateToken(token);
            log.info("STOMP frame authHeader present, command={}, tokenValidated={}", command, validated);
            if (validated) {
                String email = jwtUtil.extractEmail(token);
                UserDetails ud = userDetailsService.loadUserByUsername(email);
                Authentication authentication =
                        new UsernamePasswordAuthenticationToken(ud, null, ud.getAuthorities());
                accessor.setUser(authentication);
                if (accessor.getSessionAttributes() != null) {
                    accessor.getSessionAttributes().put(SESSION_EMAIL_KEY, email);
                }
            }
        }

        if (command == StompCommand.CONNECT) {
            authenticate(accessor);
        }

        if (command == StompCommand.SUBSCRIBE) {
            authorizeTopicSubscription(accessor);
        }

        return message;
    }

    private void authenticate(StompHeaderAccessor accessor) {
        String authHeader = firstNativeHeaderIgnoreCase(accessor, "Authorization");
        if (authHeader == null) return;

        String token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
        log.info("STOMP CONNECT authHeader present, tokenValidated={}", jwtUtil.validateToken(token));
        if (!jwtUtil.validateToken(token)) return;

        String email = jwtUtil.extractEmail(token);
        log.info("STOMP CONNECT authenticated as {}", email);

        // Persist email for later frames (SUBSCRIBE) where accessor.getUser() may be null.
        if (accessor.getSessionAttributes() != null) {
            accessor.getSessionAttributes().put(SESSION_EMAIL_KEY, email);
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(email);

        Authentication authentication =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        accessor.setUser(authentication);
    }

    private void authorizeTopicSubscription(StompHeaderAccessor accessor) {
        String destination = accessor.getDestination();
        if (destination == null) return;

        String prefix;
        if (destination.startsWith("/topic/chat/")) {
            prefix = "/topic/chat/";
        } else if (destination.startsWith("/topic/webrtc/")) {
            prefix = "/topic/webrtc/";
        } else {
            return;
        }

        Principal principal = accessor.getUser();
        String email = principal != null ? principal.getName() : null;

        if (email == null || email.isBlank()) {
            Object storedEmail = null;
            if (accessor.getSessionAttributes() != null) {
                storedEmail = accessor.getSessionAttributes().get(SESSION_EMAIL_KEY);
            }
            email = storedEmail != null ? storedEmail.toString() : null;
        }
        if (email == null || email.isBlank()) {
            log.warn("Topic subscription denied: unauthenticated for destination={}", destination);
            throw new AccessDeniedException("Unauthenticated websocket subscription");
        }

        String trackingId = destination.substring(prefix.length());
        if (trackingId.isBlank()) {
            throw new AccessDeniedException("Invalid topic destination");
        }

        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new AccessDeniedException("Courier not found for topic"));

        User requester = userRepository.findByEmail(email)
                .orElseThrow(() -> new AccessDeniedException("User not found for topic authorization"));
        boolean isAdmin = requester.getRole() == User.Role.ADMIN;

        boolean isSender = courier.getSender() != null && email.equals(courier.getSender().getEmail());
        boolean isAgent = courier.getAssignedAgent() != null && email.equals(courier.getAssignedAgent().getEmail());

        log.info("Topic subscription: dest={}, trackingId={}, user={}, isAdmin={}, isSender={}, isAgent={}",
                destination, trackingId, email, isAdmin, isSender, isAgent);

        if (!isAdmin && !isSender && !isAgent) {
            throw new AccessDeniedException("Not allowed to subscribe to this topic");
        }
    }

    private String firstNativeHeaderIgnoreCase(StompHeaderAccessor accessor, String headerName) {
        // STOMP native headers can vary in casing depending on client library.
        // StompHeaderAccessor doesn't expose native headers publicly, so we try common variants.
        String[] variants = new String[] {
                headerName,
                headerName.toLowerCase(),
                headerName.toUpperCase()
        };
        for (String v : variants) {
            String value = accessor.getFirstNativeHeader(v);
            if (value != null) return value;
        }
        return null;
    }
}

