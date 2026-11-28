package com.courier.repository;

import com.courier.model.ShipmentTemplate;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShipmentTemplateRepository extends JpaRepository<ShipmentTemplate, Long> {
    List<ShipmentTemplate> findByUser(User user);
    List<ShipmentTemplate> findByUserOrderByCreatedAtDesc(User user);
}
