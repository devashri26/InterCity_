package com.courier.repository;

import com.courier.model.ReturnRequest;
import com.courier.model.ReturnRequest.ReturnStatus;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Long> {
    List<ReturnRequest> findByCustomer(User customer);
    List<ReturnRequest> findByStatus(ReturnStatus status);
    List<ReturnRequest> findByOriginalCourier_TrackingId(String trackingId);
}
