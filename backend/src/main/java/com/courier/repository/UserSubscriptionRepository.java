package com.courier.repository;

import com.courier.model.User;
import com.courier.model.UserSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserSubscriptionRepository extends JpaRepository<UserSubscription, Long> {
    Optional<UserSubscription> findByUserAndIsActiveTrue(User user);
    List<UserSubscription> findByUser(User user);
}
