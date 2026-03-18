package com.courier.repository;

import com.courier.model.TrackingHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrackingRepository extends JpaRepository<TrackingHistory, Long> {
    List<TrackingHistory> findByTrackingIdOrderByTimestampAsc(String trackingId);
}
