package com.courier.repository;

import com.courier.model.Courier;
import com.courier.model.Rating;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    Optional<Rating> findByCourier(Courier courier);
    List<Rating> findByDeliveryAgent(User agent);
    List<Rating> findByCustomer(User customer);
    List<Rating> findByDeliveryAgentOrderByCreatedAtDesc(User agent);
}
