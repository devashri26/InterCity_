package com.courier.repository;

import com.courier.model.DeliveryAgent;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DeliveryAgentRepository extends JpaRepository<DeliveryAgent, Long> {
    List<DeliveryAgent> findByAvailableTrue();
    Optional<DeliveryAgent> findByUser(User user);
}
