package com.courier.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    private String name;

    @Column(unique = true)
    private String email;

    private String password;
    private String phone;

    @Enumerated(EnumType.STRING)
    private Role role = Role.CUSTOMER;

    // Extended profile fields
    private String alternatePhone;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String gender;
    private LocalDate dateOfBirth;
    private String profilePicture;   // URL or base64

    // Agent-specific
    private String vehicleType;
    private String vehicleNumber;
    private String licenseNumber;
    private String agentZone;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    private String resetToken;
    private Long resetTokenExpiry;

    // C12. Saved Payment Methods
    private String razorpayCustomerId; // Razorpay customer ID for tokenization
    private String defaultPaymentMethodId; // Razorpay token ID

    // C10. Subscription tracking (user may have subscription)
    @OneToMany(cascade = CascadeType.ALL, mappedBy = "user")
    private java.util.List<UserSubscription> subscriptions;

    // C4. Address Book
    @OneToMany(cascade = CascadeType.ALL, mappedBy = "user")
    private java.util.List<SavedAddress> savedAddresses;

    // C13. Saved Shipment Templates
    @OneToMany(cascade = CascadeType.ALL, mappedBy = "user")
    private java.util.List<ShipmentTemplate> shipmentTemplates;

    public enum Role { CUSTOMER, DELIVERY_AGENT, ADMIN }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public String getAlternatePhone() { return alternatePhone; }
    public void setAlternatePhone(String alternatePhone) { this.alternatePhone = alternatePhone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public String getProfilePicture() { return profilePicture; }
    public void setProfilePicture(String profilePicture) { this.profilePicture = profilePicture; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }
    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }
    public String getAgentZone() { return agentZone; }
    public void setAgentZone(String agentZone) { this.agentZone = agentZone; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public String getResetToken() { return resetToken; }
    public void setResetToken(String resetToken) { this.resetToken = resetToken; }
    public Long getResetTokenExpiry() { return resetTokenExpiry; }
    public void setResetTokenExpiry(Long resetTokenExpiry) { this.resetTokenExpiry = resetTokenExpiry; }

    // C12. Saved Payment Methods
    public String getRazorpayCustomerId() { return razorpayCustomerId; }
    public void setRazorpayCustomerId(String razorpayCustomerId) { this.razorpayCustomerId = razorpayCustomerId; }
    public String getDefaultPaymentMethodId() { return defaultPaymentMethodId; }
    public void setDefaultPaymentMethodId(String defaultPaymentMethodId) { this.defaultPaymentMethodId = defaultPaymentMethodId; }

    // C10. Subscription tracking
    public java.util.List<UserSubscription> getSubscriptions() { return subscriptions; }
    public void setSubscriptions(java.util.List<UserSubscription> subscriptions) { this.subscriptions = subscriptions; }

    // C4. Address Book
    public java.util.List<SavedAddress> getSavedAddresses() { return savedAddresses; }
    public void setSavedAddresses(java.util.List<SavedAddress> savedAddresses) { this.savedAddresses = savedAddresses; }

    // C13. Saved Shipment Templates
    public java.util.List<ShipmentTemplate> getShipmentTemplates() { return shipmentTemplates; }
    public void setShipmentTemplates(java.util.List<ShipmentTemplate> shipmentTemplates) { this.shipmentTemplates = shipmentTemplates; }
}
