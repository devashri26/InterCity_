package com.courier.service;

import com.courier.model.TrackingHistory;
import com.courier.repository.TrackingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TrackingService {

    @Autowired private TrackingRepository trackingRepository;

    public List<TrackingHistory> getTrackingHistory(String trackingId) {
        return trackingRepository.findByTrackingIdOrderByTimestampAsc(trackingId);
    }
}
