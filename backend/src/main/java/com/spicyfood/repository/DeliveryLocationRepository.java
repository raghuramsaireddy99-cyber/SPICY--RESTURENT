package com.spicyfood.repository;

import com.spicyfood.entity.DeliveryLocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DeliveryLocationRepository extends JpaRepository<DeliveryLocation, Long> {
    Optional<DeliveryLocation> findTopByOrderIdOrderByCreatedAtDesc(Long orderId);
}
