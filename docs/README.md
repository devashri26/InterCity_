# Inter-City Courier Management System

A full-stack web application for managing inter-city parcel deliveries with real-time tracking.

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Backend   | Java 17+, Spring Boot, Spring Security, JWT |
| Database  | MySQL 8                           |
| Frontend  | React 18, Vite, React Router      |
| Real-time | WebSocket, STOMP, SockJS          |
| Maps      | Leaflet.js                        |

---

## Project Structure

```
courier-management-system/
├── backend/                  # Spring Boot REST API
│   └── src/main/java/com/courier/
│       ├── config/           # JWT, Security, WebSocket config
│       ├── controller/       # REST controllers
│       ├── service/          # Business logic
│       ├── model/            # JPA entities
│       ├── repository/       # Spring Data JPA repos
│       └── dto/              # Request/Response DTOs
├── courier-frontend/         # React + Vite frontend
│   └── src/
│       ├── api/              # Axios instance & service calls
│       ├── components/       # Reusable UI components
│       ├── context/          # Auth context (React Context API)
│       └── pages/            # Route-level page components
└── docs/                     # Project documentation
```

---

## Prerequisites

- Java JDK 17 or higher
- Maven 3.6+
- MySQL 8
- Node.js 18+

---

## Setup & Run

### 1. Database

```sql
CREATE DATABASE courier_db;
```

### 2. Backend

```bash
cd backend
mvn clean package -DskipTests
java -jar target/courier-management-system-0.0.1-SNAPSHOT.jar
```

Runs on: `http://localhost:8080`

### 3. Frontend

```bash
cd courier-frontend
npm install
npm run dev
```

Runs on: `http://localhost:5173`

---

## User Roles

| Role           | Access                                      |
|----------------|---------------------------------------------|
| CUSTOMER       | Book courier, track parcel, view orders     |
| DELIVERY_AGENT | Accept parcels, update status, verify delivery OTP  |
| ADMIN          | Manage all users, couriers, assign agents   |

---

## Key Features

- JWT-based authentication with role-based access control
- Parcel booking with auto-generated tracking ID
- Live location tracking (WebSocket + Leaflet map)
- Delivery agent workflow: Accept → Pickup → Transit → Deliver
- OTP-based delivery confirmation
- Admin dashboard with full system overview
