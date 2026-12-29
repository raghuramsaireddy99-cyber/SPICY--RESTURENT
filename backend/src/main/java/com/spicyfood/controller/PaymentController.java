package com.spicyfood.controller;

import com.spicyfood.dto.ApiDtos.CreatePaymentOrderRequest;
import com.spicyfood.dto.ApiDtos.VerifyPaymentRequest;
import com.spicyfood.entity.Order;
import com.spicyfood.entity.Payment;
import com.spicyfood.entity.User;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.payment.RazorpayService;
import com.spicyfood.repository.OrderRepository;
import com.spicyfood.repository.PaymentRepository;
import com.spicyfood.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final RazorpayService razorpayService;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;

    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createOrder(@Valid @RequestBody CreatePaymentOrderRequest req) {
        Order order = orderRepository.findById(req.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + req.orderId()));
        return ResponseEntity.ok(razorpayService.createPaymentOrder(order));
    }

    @PostMapping("/verify")
    public ResponseEntity<Payment> verify(@Valid @RequestBody VerifyPaymentRequest req) {
        return ResponseEntity.ok(razorpayService.verifyPayment(
                req.razorpayOrderId(), req.razorpayPaymentId(), req.razorpaySignature()));
    }

    @GetMapping("/history")
    public ResponseEntity<List<Payment>> history(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(paymentRepository.findByUserIdOrderByCreatedAtDesc(user.getId()));
    }
}
