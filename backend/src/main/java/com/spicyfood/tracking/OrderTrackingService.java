package com.spicyfood.tracking;

import com.spicyfood.entity.DeliveryLocation;
import com.spicyfood.entity.Enums;
import com.spicyfood.entity.Order;
import com.spicyfood.entity.OrderTracking;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.repository.DeliveryLocationRepository;
import com.spicyfood.repository.OrderRepository;
import com.spicyfood.repository.OrderTrackingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class OrderTrackingService {

    private final OrderRepository orderRepository;
    private final OrderTrackingRepository trackingRepository;
    private final DeliveryLocationRepository locationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public Map<String, Object> getTrackingDetails(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        List<OrderTracking> history = trackingRepository.findByOrderIdOrderByCreatedAtAsc(orderId);
        DeliveryLocation latestLoc = locationRepository.findTopByOrderIdOrderByCreatedAtDesc(orderId).orElse(null);

        Map<String, Object> res = new HashMap<>();
        res.put("orderId", order.getId());
        res.put("orderNumber", order.getOrderNumber());
        res.put("status", order.getOrderStatus());
        res.put("deliveryPerson", order.getDeliveryPerson());
        res.put("latestLocation", latestLoc);
        res.put("timeline", history);
        return res;
    }

    @Transactional
    public Order updateStatus(Long orderId, Enums.OrderStatus status, String note) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        order.setOrderStatus(status);
        orderRepository.save(order);

        OrderTracking entry = OrderTracking.builder()
                .order(order)
                .status(status)
                .note(note != null ? note : "Status updated to " + status.name())
                .build();
        trackingRepository.save(entry);

        // Real-time WebSocket push to subscribers
        messagingTemplate.convertAndSend("/topic/orders/" + orderId, getTrackingDetails(orderId));
        return order;
    }

    @Transactional
    public DeliveryLocation updateLocation(Long orderId, Double lat, Double lng, String eta) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        DeliveryLocation loc = DeliveryLocation.builder()
                .order(order)
                .deliveryPerson(order.getDeliveryPerson())
                .latitude(lat)
                .longitude(lng)
                .eta(eta)
                .build();
        locationRepository.save(loc);

        messagingTemplate.convertAndSend("/topic/orders/" + orderId + "/location", loc);
        return loc;
    }
}
