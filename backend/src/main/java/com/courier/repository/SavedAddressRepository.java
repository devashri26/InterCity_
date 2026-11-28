package com.courier.repository;

import com.courier.model.SavedAddress;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedAddressRepository extends JpaRepository<SavedAddress, Long> {
    List<SavedAddress> findByUser(User user);
    List<SavedAddress> findByUserAndAddressType(User user, String addressType);
    Optional<SavedAddress> findByUserAndIsDefault(User user, Boolean isDefault);
}
