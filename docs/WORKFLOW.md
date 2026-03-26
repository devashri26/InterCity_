# System Workflow

## 1. Customer Flow

```
Register / Login
      ↓
Book Courier (enter parcel details)
      ↓
System generates Tracking ID (e.g. TRK1A2B3C4)
      ↓
Track parcel status anytime via Tracking ID
      ↓
Receive OTP from delivery agent at doorstep
      ↓
Confirm delivery
```

---

## 2. Delivery Agent Flow

```
Login as DELIVERY_AGENT
      ↓
View available BOOKED parcels
      ↓
Accept a parcel → status: PICKED_UP
      ↓
Pick up parcel from sender address
      ↓
Mark IN_TRANSIT → status: IN_TRANSIT
      ↓
Mark Out for Delivery → status: OUT_FOR_DELIVERY
      ↓
Generate OTP → send to customer email + display on tracking page
      ↓
Customer provides OTP to agent → agent verifies → status: DELIVERED
```

---

## 3. Admin Flow

```
Login as ADMIN
      ↓
View all couriers and users
      ↓
Assign delivery agents manually if needed
      ↓
Update courier status
      ↓
Monitor system stats (total, active, delivered)
```

---

## 4. Live Tracking Flow

```
Parcel status = PICKED_UP / IN_TRANSIT / OUT_FOR_DELIVERY
      ↓
Customer opens Track Parcel page
      ↓
Leaflet map loads with live agent location
      ↓
Agent app sends location via WebSocket (STOMP)
      ↓
Map marker updates in real-time (🛵)
```

---

## 5. Status Lifecycle

```
BOOKED
  └─→ PICKED_UP       (agent accepts parcel)
        └─→ IN_TRANSIT        (parcel in transport)
              └─→ OUT_FOR_DELIVERY   (agent at destination city)
                    └─→ DELIVERED          (OTP confirmed)
```
