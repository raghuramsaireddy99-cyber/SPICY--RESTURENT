package com.spicyfood.controller;

import com.spicyfood.entity.Enums;
import com.spicyfood.entity.Order;
import com.spicyfood.entity.User;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.repository.FoodItemRepository;
import com.spicyfood.repository.OrderRepository;
import com.spicyfood.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final FoodItemRepository foodRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        List<Order> allOrders = orderRepository.findAll();
        BigDecimal revenue = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == Enums.PaymentStatus.PAID)
                .map(Order::getGrandTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalOrders", allOrders.size());
        stats.put("totalRevenue", revenue);
        stats.put("totalCustomers", userRepository.count());
        stats.put("totalFoodItems", foodRepository.count());
        stats.put("pendingOrders", allOrders.stream().filter(o ->
                o.getOrderStatus() != Enums.OrderStatus.DELIVERED && o.getOrderStatus() != Enums.OrderStatus.CANCELLED).count());
        stats.put("completedOrders", orderRepository.countByOrderStatus(Enums.OrderStatus.DELIVERED));
        stats.put("cancelledOrders", orderRepository.countByOrderStatus(Enums.OrderStatus.CANCELLED));
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/reports")
    public ResponseEntity<Map<String, Object>> getReports() {
        Map<String, Object> report = new HashMap<>();
        report.put("totalOrders", orderRepository.count());
        report.put("recentOrders", orderRepository.findAllByOrderByCreatedAtDesc());
        return ResponseEntity.ok(report);
    }

    @GetMapping("/customers")
    public ResponseEntity<List<User>> getCustomers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PutMapping("/customers/{id}/status")
    public ResponseEntity<User> toggleCustomerStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
        user.setActive(body.getOrDefault("active", !Boolean.TRUE.equals(user.getActive())));
        return ResponseEntity.ok(userRepository.save(user));
    }
}
