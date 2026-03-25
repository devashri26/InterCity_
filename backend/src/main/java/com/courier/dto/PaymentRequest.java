package com.courier.dto;

public class PaymentRequest {
    private Long amount;
    private String currency;
    private String bookingId;
    private String description;
    private String callbackUrl;
    private String paymentMethod; // razorpay, phonepe, cod

    public PaymentRequest() {}

    public PaymentRequest(Long amount, String currency, String bookingId, String description) {
        this.amount = amount;
        this.currency = currency;
        this.bookingId = bookingId;
        this.description = description;
    }

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getBookingId() {
        return bookingId;
    }

    public void setBookingId(String bookingId) {
        this.bookingId = bookingId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCallbackUrl() {
        return callbackUrl;
    }

    public void setCallbackUrl(String callbackUrl) {
        this.callbackUrl = callbackUrl;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}
