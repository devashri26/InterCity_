package com.courier.dto;

public class AuthResponse {
    private String token;
    private String role;
    private String name;
    private Long userId;
    private String email;

    public AuthResponse(String token, String role, String name, Long userId, String email) {
        this.token = token;
        this.role = role;
        this.name = name;
        this.userId = userId;
        this.email = email;
    }

    public String getToken() { return token; }
    public String getRole() { return role; }
    public String getName() { return name; }
    public Long getUserId() { return userId; }
    public String getEmail() { return email; }
}
