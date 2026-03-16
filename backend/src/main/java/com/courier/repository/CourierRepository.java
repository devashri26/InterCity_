package com.courier.repository;

import com.courier.model.Courier;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CourierRepository extends JpaRepository<Courier, Long> {
    Optional<Courier> findByTrackingId(String trackingId);
    List<Courier> findBySender(User sender);
    List<Courier> findByStatus(Courier.CourierStatus status);
    List<Courier> findByAssignedAgent(User agent);
}
