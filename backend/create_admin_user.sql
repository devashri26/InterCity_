-- SQL Script to Create Admin User for City Courier
-- Email: admin@intercity.com
-- Password: admin123 (bcrypt hashed)
-- Hash generated from: https://bcrypt-generator.com/

INSERT INTO user (user_id, first_name, last_name, email, phone, password, role, created_at, updated_at, is_active)
VALUES (
    UUID(),
    'Admin',
    'Manager',
    'admin@intercity.com',
    '9999999999',
    '$2a$10$3oSpqaDPjNANPXwc4L0ZzeYxhLXRhLZnRCvlQqkxQ1PF0Y4aLZM2G',
    'ADMIN',
    NOW(),
    NOW(),
    1
);

-- Note: If the hash above doesn't work, use this Java/Spring Security bcrypt hash:
-- Password: admin123
-- Bcrypt Hash: $2a$10$3oSpqaDPjNANPXwc4L0ZzeYxhLXRhLZnRCvlQqkxQ1PF0Y4aLZM2G

-- To verify password on login, it will be hashed by Spring Security BCryptPasswordEncoder
