package com.spicyfood.payment;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import com.spicyfood.entity.Enums;
import com.spicyfood.entity.Payment;
import com.spicyfood.exception.BadRequestException;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.repository.OrderRepository;
import com.spicyfood.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class RazorpayService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    @Transactional
    public Map<String, Object> createPaymentOrder(com.spicyfood.entity.Order appOrder) {
        long amountPaise = appOrder.getGrandTotal().multiply(BigDecimal.valueOf(100)).longValue();
        String razorpayOrderId;

        if (keyId != null && keyId.startsWith("rzp_") && !keyId.contains("YourKeyIdHere")) {
            try {
                RazorpayClient client = new RazorpayClient(keyId, keySecret);
                JSONObject options = new JSONObject();
                options.put("amount", amountPaise);
                options.put("currency", "INR");
                options.put("receipt", appOrder.getOrderNumber());
                Order rzpOrder = client.orders.create(options);
                razorpayOrderId = rzpOrder.get("id");
            } catch (Exception e) {
                throw new BadRequestException("Razorpay order creation failed: " + e.getMessage());
            }
        } else {
            // Sandbox/practice fallback order ID when live Razorpay keys aren't configured
            razorpayOrderId = "order_DEMO_" + UUID.randomUUID().toString().substring(0, 10);
            log.info("Created sandbox payment order {} for {}", razorpayOrderId, appOrder.getOrderNumber());
        }

        Payment payment = Payment.builder()
                .order(appOrder)
                .user(appOrder.getUser())
                .razorpayOrderId(razorpayOrderId)
                .amount(appOrder.getGrandTotal())
                .currency("INR")
                .paymentMethod(appOrder.getPaymentMethod())
                .status(Enums.PaymentStatus.PENDING)
                .build();
        paymentRepository.save(payment);

        Map<String, Object> response = new HashMap<>();
        response.put("razorpayOrderId", razorpayOrderId);
        response.put("keyId", keyId); // Safe public key only — secret never sent to frontend!
        response.put("amount", amountPaise);
        response.put("currency", "INR");
        response.put("orderNumber", appOrder.getOrderNumber());
        return response;
    }

    @Transactional
    public Payment verifyPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        // Prevent duplicate payment processing
        if (paymentRepository.existsByRazorpayPaymentId(razorpayPaymentId)) {
            throw new BadRequestException("Duplicate payment detected: transaction already processed");
        }

        Payment payment = paymentRepository.findByRazorpayOrderId(razorpayOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment order not found"));

        if (payment.getStatus() == Enums.PaymentStatus.PAID) {
            throw new BadRequestException("Payment already verified for this order");
        }

        boolean valid = true;
        if (!razorpayOrderId.startsWith("order_DEMO_")) {
            try {
                JSONObject attributes = new JSONObject();
                attributes.put("razorpay_order_id", razorpayOrderId);
                attributes.put("razorpay_payment_id", razorpayPaymentId);
                attributes.put("razorpay_signature", razorpaySignature);
                valid = Utils.verifyPaymentSignature(attributes, keySecret);
            } catch (Exception e) {
                valid = false;
            }
        }

        if (!valid) {
            payment.setStatus(Enums.PaymentStatus.FAILED);
            payment.setFailureReason("Signature verification failed");
            paymentRepository.save(payment);
            com.spicyfood.entity.Order order = payment.getOrder();
            order.setPaymentStatus(Enums.PaymentStatus.FAILED);
            orderRepository.save(order);
            throw new BadRequestException("Payment signature verification failed");
        }

        payment.setRazorpayPaymentId(razorpayPaymentId);
        payment.setRazorpaySignature(razorpaySignature);
        payment.setStatus(Enums.PaymentStatus.PAID);
        paymentRepository.save(payment);

        com.spicyfood.entity.Order order = payment.getOrder();
        order.setPaymentStatus(Enums.PaymentStatus.PAID);
        orderRepository.save(order);

        return payment;
    }
}
