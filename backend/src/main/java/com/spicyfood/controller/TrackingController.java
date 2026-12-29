package com.spicyfood.controller;

import com.spicyfood.dto.ApiDtos.LocationUpdateRequest;
import com.spicyfood.dto.ApiDtos.OrderStatusRequest;
import com.spicyfood.entity.DeliveryLocation;
import com.spicyfood.entity.Order;
import com.spicyfood.tracking.OrderTrackingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/tracking")
@RequiredArgsConstructor
public class TrackingController {

    private final OrderTrackingService trackingService;

    @GetMapping("/{orderId}")
    public ResponseEntity<Map<String, Object>> getTracking(@PathVariable Long orderId) {
        return ResponseEntity.ok(trackingService.getTrackingDetails(orderId));
    }

    @PutMapping("/{orderId}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'DELIVERY')")
    public ResponseEntity<Order> updateStatus(@PathVariable Long orderId, @Valid @RequestBody OrderStatusRequest req) {
        return ResponseEntity.ok(trackingService.updateStatus(orderId, req.status(), req.note()));
    }

    @PostMapping("/location")
    @PreAuthorize("hasAnyRole('ADMIN', 'DELIVERY')")
    public ResponseEntity<DeliveryLocation> updateLocation(@Valid @RequestBody LocationUpdateRequest req) {
        return ResponseEntity.ok(trackingService.updateLocation(
                req.orderId(), req.latitude(), req.longitude(), req.eta()));
    }
}
