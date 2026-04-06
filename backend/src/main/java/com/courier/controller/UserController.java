package com.courier.controller;

import com.courier.dto.UserProfileDTO;
import com.courier.model.User;
import com.courier.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /** GET /api/users/me — fetch logged-in user's profile */
    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .map(u -> ResponseEntity.ok(toDTO(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    /** PUT /api/users/me — update logged-in user's profile */
    @PutMapping("/me")
    public ResponseEntity<?> updateMyProfile(@RequestBody UserProfileDTO dto, Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .map(u -> {
                    if (dto.getName() != null) u.setName(dto.getName());
                    if (dto.getPhone() != null) u.setPhone(dto.getPhone());
                    if (dto.getAlternatePhone() != null) u.setAlternatePhone(dto.getAlternatePhone());
                    if (dto.getAddress() != null) u.setAddress(dto.getAddress());
                    if (dto.getCity() != null) u.setCity(dto.getCity());
                    if (dto.getState() != null) u.setState(dto.getState());
                    if (dto.getPincode() != null) u.setPincode(dto.getPincode());
                    if (dto.getGender() != null) u.setGender(dto.getGender());
                    if (dto.getDateOfBirth() != null) u.setDateOfBirth(dto.getDateOfBirth());
                    if (dto.getProfilePicture() != null) u.setProfilePicture(dto.getProfilePicture());
                    // Agent fields
                    if (dto.getVehicleType() != null) u.setVehicleType(dto.getVehicleType());
                    if (dto.getVehicleNumber() != null) u.setVehicleNumber(dto.getVehicleNumber());
                    if (dto.getLicenseNumber() != null) u.setLicenseNumber(dto.getLicenseNumber());
                    if (dto.getAgentZone() != null) u.setAgentZone(dto.getAgentZone());
                    u.setUpdatedAt(LocalDateTime.now());
                    userRepository.save(u);
                    Map<String, Object> res = new HashMap<>();
                    res.put("success", true);
                    res.put("message", "Profile updated successfully");
                    res.put("profile", toDTO(u));
                    return ResponseEntity.ok(res);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /** GET /api/users/{id} — kept for admin use */
    @GetMapping("/{id}")
    public ResponseEntity<User> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /** PUT /api/users/me/password — change password */
    @PutMapping("/me/password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> body, Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .map(u -> {
                    String current = body.get("currentPassword");
                    String newPw = body.get("newPassword");
                    if (!passwordEncoder.matches(current, u.getPassword())) {
                        Map<String, String> err = new HashMap<>();
                        err.put("message", "Current password is incorrect.");
                        return ResponseEntity.badRequest().body(err);
                    }
                    u.setPassword(passwordEncoder.encode(newPw));
                    u.setUpdatedAt(LocalDateTime.now());
                    userRepository.save(u);
                    Map<String, Object> res = new HashMap<>();
                    res.put("success", true);
                    res.put("message", "Password changed successfully.");
                    return ResponseEntity.ok(res);
                })
                .orElse(ResponseEntity.notFound().build());
    }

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
        dto.setProfilePicture(u.getProfilePicture());
        dto.setRole(u.getRole().name());
        dto.setVehicleType(u.getVehicleType());
        dto.setVehicleNumber(u.getVehicleNumber());
        dto.setLicenseNumber(u.getLicenseNumber());
        dto.setAgentZone(u.getAgentZone());
        dto.setCreatedAt(u.getCreatedAt());
        return dto;
    }
}
