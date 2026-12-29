package com.spicyfood.controller;

import com.spicyfood.dto.ApiDtos.CreateOrderRequest;
import com.spicyfood.dto.ApiDtos.OrderItemInput;
import com.spicyfood.dto.ApiDtos.OrderStatusRequest;
import com.spicyfood.entity.*;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.repository.*;
import com.spicyfood.service.EmailService;
import com.spicyfood.tracking.OrderTrackingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Year;
import java.util.List;
import java.util.Random;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class OrderController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final FoodItemRepository foodRepository;
    private final CouponRepository couponRepository;
    private final InvoiceRepository invoiceRepository;
    private final OrderTrackingRepository trackingRepository;
    private final OrderTrackingService trackingService;
    private final EmailService emailService;

    @PostMapping("/orders")
    @Transactional
    public ResponseEntity<Order> createOrder(Authentication auth, @Valid @RequestBody CreateOrderRequest req) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Order order = Order.builder()
                .orderNumber("SF-" + Year.now().getValue() + "-" + (1000 + new Random().nextInt(9000)))
                .user(user)
                .deliveryAddress(req.deliveryAddress())
                .paymentMethod(req.paymentMethod() != null ? req.paymentMethod() : "Razorpay")
                .couponCode(req.couponCode())
                .orderStatus(Enums.OrderStatus.ORDER_PLACED)
                .paymentStatus(Enums.PaymentStatus.PENDING)
                .subtotal(BigDecimal.ZERO)
                .tax(BigDecimal.ZERO)
                .deliveryCharges(BigDecimal.ZERO)
                .discount(BigDecimal.ZERO)
                .grandTotal(BigDecimal.ZERO)
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItemInput input : req.items()) {
            FoodItem food = foodRepository.findById(input.foodId())
                    .orElseThrow(() -> new ResourceNotFoundException("Food not found: " + input.foodId()));
            BigDecimal lineTotal = food.getPrice().multiply(BigDecimal.valueOf(input.quantity()));
            subtotal = subtotal.add(lineTotal);
            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .foodItem(food)
                    .itemName(food.getName())
                    .unitPrice(food.getPrice())
                    .quantity(input.quantity())
                    .lineTotal(lineTotal)
                    .build());
        }

        BigDecimal tax = subtotal.multiply(BigDecimal.valueOf(0.05)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal delivery = subtotal.compareTo(BigDecimal.valueOf(499)) >= 0
                ? BigDecimal.ZERO : BigDecimal.valueOf(40);
        BigDecimal discount = BigDecimal.ZERO;

        if (req.couponCode() != null && !req.couponCode().isBlank()) {
            Coupon coupon = couponRepository.findByCodeIgnoreCaseAndActiveTrue(req.couponCode()).orElse(null);
            if (coupon != null && (coupon.getMinOrderAmount() == null || subtotal.compareTo(coupon.getMinOrderAmount()) >= 0)) {
                if (coupon.getDiscountType() == Enums.DiscountType.PERCENT) {
                    discount = subtotal.multiply(coupon.getDiscountValue())
                            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                    if (coupon.getMaxDiscount() != null && discount.compareTo(coupon.getMaxDiscount()) > 0) {
                        discount = coupon.getMaxDiscount();
                    }
                } else {
                    discount = coupon.getDiscountValue();
                }
            }
        }

        BigDecimal grandTotal = subtotal.add(tax).add(delivery).subtract(discount).max(BigDecimal.ZERO);
        order.setSubtotal(subtotal);
        order.setTax(tax);
        order.setDeliveryCharges(delivery);
        order.setDiscount(discount);
        order.setGrandTotal(grandTotal);

        Order saved = orderRepository.save(order);

        trackingRepository.save(OrderTracking.builder()
                .order(saved)
                .status(Enums.OrderStatus.ORDER_PLACED)
                .note("Order placed successfully")
                .build());

        invoiceRepository.save(Invoice.builder()
                .invoiceNumber("INV-" + saved.getOrderNumber())
                .order(saved)
                .grandTotal(saved.getGrandTotal())
                .build());

        emailService.sendEmail(user.getEmail(), "SPICY FOOD Order Confirmation #" + saved.getOrderNumber(),
                "Your order of Rs. " + saved.getGrandTotal() + " has been placed and is being prepared!");

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/orders/my-orders")
    public ResponseEntity<List<Order>> getMyOrders(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<Order> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id)));
    }

    @GetMapping("/admin/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAllByOrderByCreatedAtDesc());
    }

    @PutMapping("/admin/orders/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Order> updateStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusRequest req) {
        return ResponseEntity.ok(trackingService.updateStatus(id, req.status(), req.note()));
    }
}
