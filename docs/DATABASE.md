# Database Schema

Database: `courier_db`  
Engine: MySQL 8  
ORM: Spring Data JPA (auto DDL via `ddl-auto=update`)

---

## Tables

### users

| Column    | Type         | Notes                          |
|-----------|--------------|--------------------------------|
| user_id   | BIGINT (PK)  | Auto increment                 |
| name      | VARCHAR(255) |                                |
| email     | VARCHAR(255) | Unique                         |
| password  | VARCHAR(255) | BCrypt hashed                  |
| phone     | VARCHAR(20)  |                                |
| role      | VARCHAR(50)  | CUSTOMER / DELIVERY_AGENT / ADMIN |

---

### couriers

| Column          | Type         | Notes                          |
|-----------------|--------------|--------------------------------|
| courier_id      | BIGINT (PK)  | Auto increment                 |
| tracking_id     | VARCHAR(255) | Unique, e.g. TRK1A2B3C4        |
| sender_id       | BIGINT (FK)  | → users.user_id                |
| agent_id        | BIGINT (FK)  | → users.user_id (nullable)     |
| receiver_name   | VARCHAR(255) |                                |
| receiver_phone  | VARCHAR(20)  |                                |
| pickup_address  | VARCHAR(255) |                                |
| destination     | VARCHAR(255) |                                |
| parcel_type     | VARCHAR(100) |                                |
| weight          | DOUBLE       | in kg                          |
| price           | DOUBLE       | in INR ₹                       |
| status          | VARCHAR(50)  | BOOKED / PICKED_UP / IN_TRANSIT / OUT_FOR_DELIVERY / DELIVERED |
| delivery_otp    | VARCHAR(10)  | 4-digit OTP (nullable)         |
| otp_verified    | BOOLEAN      | Default false                  |
| created_at      | DATETIME     | Auto set on creation           |

---

### tracking_history

| Column      | Type         | Notes                          |
|-------------|--------------|--------------------------------|
| id          | BIGINT (PK)  | Auto increment                 |
| tracking_id | VARCHAR(255) | References couriers.tracking_id |
| location    | VARCHAR(255) |                                |
| status      | VARCHAR(50)  |                                |
| timestamp   | DATETIME     | Auto set                       |

---

### delivery_agents

| Column   | Type         | Notes          |
|----------|--------------|----------------|
| agent_id | BIGINT (PK)  | Auto increment |
| name     | VARCHAR(255) |                |
| phone    | VARCHAR(20)  |                |
| vehicle  | VARCHAR(100) |                |

---

## Price Calculation

| Weight       | Price  |
|--------------|--------|
| Up to 1 kg   | ₹50    |
| 1 – 5 kg     | ₹100   |
| 5 – 10 kg    | ₹200   |
| Above 10 kg  | ₹200 + ₹20 per extra kg |
