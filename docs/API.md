# API Documentation

Base URL: `http://localhost:8080/api`

---

## Authentication

### Register User
`POST /auth/register`

**Request:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "phone": "9876543210",
  "role": "CUSTOMER"
}
```
**Response:** `200 OK` — JWT token + user info

---

### Login
`POST /auth/login`

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "token": "eyJhbGci...",
  "name": "John Doe",
  "email": "user@example.com",
  "role": "CUSTOMER"
}
```

---

## Courier

> All courier endpoints require `Authorization: Bearer <token>` header.

### Book a Courier
`POST /courier`

**Request:**
```json
{
  "receiverName": "Jane Doe",
  "receiverPhone": "9123456789",
  "pickupAddress": "Pune, Maharashtra",
  "destination": "Mumbai, Maharashtra",
  "parcelType": "Document",
  "weight": 1.5
}
```
**Response:** Courier object with generated `trackingId`

---

### Get My Couriers
`GET /courier/my`

Returns all couriers booked by the logged-in customer.

---

### Get All Couriers (Admin)
`GET /courier`

Returns all couriers in the system.

---

### Get by Tracking ID
`GET /courier/{trackingId}`

---

### Get Delivery OTP
`GET /courier/{trackingId}/otp`

Returns the delivery OTP for the authenticated customer who owns the courier. Only works when status is `OUT_FOR_DELIVERY` and OTP has been generated.

**Response:**
```json
{ "otp": "4821" }
```
*Returns `{"otp": null}` if no OTP available*

---

### Update Status (Admin)
`PUT /courier/status/{trackingId}`

**Request:**
```json
{
  "status": "IN_TRANSIT",
  "location": "Pune Warehouse"
}
```

---

## Delivery Agent

> Requires `DELIVERY_AGENT` role.

### Get Available Parcels
`GET /delivery/available`

Returns all parcels with status `BOOKED`.

---

### Accept Parcel
`POST /delivery/accept/{trackingId}`

Agent accepts a booked parcel. Status changes to `PICKED_UP`.

---

### My Deliveries
`GET /delivery/my`

Returns all parcels assigned to the logged-in agent.

---

### Update Delivery Status
`PUT /delivery/status`

**Request:**
```json
{
  "trackingId": "TRK1A2B3C4",
  "status": "IN_TRANSIT",
  "location": "Pune Highway"
}
```

---

### Generate OTP
`POST /delivery/otp/{trackingId}`

Generates a 4-digit OTP for delivery confirmation and sends it to the customer's email.

**Response:**
```json
"OTP sent to customer email"
```

---

### Confirm Delivery
`POST /delivery/confirm/{trackingId}`

**Request:**
```json
{ "otp": "4821" }
```

Status changes to `DELIVERED`.

---

## Tracking

### Track Parcel (Public)
`GET /tracking/{trackingId}`

Returns full tracking history. No auth required.

---

## Live Location (WebSocket)

**Connect:** `ws://localhost:8080/ws` (via SockJS)

**Subscribe:** `/topic/location/{trackingId}`

**Publish:** `/app/location`

**Payload:**
```json
{
  "trackingId": "TRK1A2B3C4",
  "lat": 18.5204,
  "lng": 73.8567,
  "agentName": "Ravi Kumar"
}
```

---

## Courier Status Flow

```
BOOKED → PICKED_UP → IN_TRANSIT → OUT_FOR_DELIVERY → DELIVERED
```
