package com.courier.repository;

import com.courier.model.Courier;
import com.courier.model.DeliveryStop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DeliveryStopRepository extends JpaRepository<DeliveryStop, Long> {
    List<DeliveryStop> findByParentCourierOrderBySequenceNumber(Courier courier);
    List<DeliveryStop> findByParentCourierAndIsDeliveredFalse(Courier courier);
}
