package com.courier.repository;

import com.courier.model.Courier;
import com.courier.model.PackagingOrder;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PackagingOrderRepository extends JpaRepository<PackagingOrder, Long> {
    List<PackagingOrder> findByCourier(Courier courier);
    List<PackagingOrder> findByCustomer(User customer);
}
