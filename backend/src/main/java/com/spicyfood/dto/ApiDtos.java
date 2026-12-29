package com.spicyfood.dto;

import com.spicyfood.entity.Enums;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

public final class ApiDtos {
    private ApiDtos() {}

    public record RegisterRequest(
            @NotBlank String fullName,
            @Email @NotBlank String email,
            @NotBlank String mobileNumber,
            @Size(min = 6) @NotBlank String password,
            @NotBlank String confirmPassword,
            String address
    ) {}

    public record LoginRequest(
            @NotBlank String identifier,
            @NotBlank String password
    ) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record ForgotPasswordRequest(@Email @NotBlank String email) {}

    public record UserDto(Long id, String name, String email, String phone, String address, String role, Boolean active) {}

    public record AuthResponse(String accessToken, String refreshToken, UserDto user) {}

    public record FoodRequest(
            @NotBlank String name,
            String description,
            @NotNull @DecimalMin("1.0") BigDecimal price,
            BigDecimal originalPrice,
            String imageUrl,
            Enums.SpiceLevel spiceLevel,
            Boolean isVeg,
            Boolean isPopular,
            Boolean available,
            String prepTime,
            @NotNull Long categoryId
    ) {}

    public record CategoryRequest(
            @NotBlank String name,
            String description,
            String emoji,
            Boolean active
    ) {}

    public record CartRequest(
            @NotNull Long foodId,
            @NotNull @Min(1) Integer quantity
    ) {}

    public record OrderItemInput(
            @NotNull Long foodId,
            @NotNull @Min(1) Integer quantity
    ) {}

    public record CreateOrderRequest(
            @NotBlank String deliveryAddress,
            String couponCode,
            String paymentMethod,
            @NotEmpty List<OrderItemInput> items
    ) {}

    public record OrderStatusRequest(
            @NotNull Enums.OrderStatus status,
            String note
    ) {}

    public record CreatePaymentOrderRequest(@NotNull Long orderId) {}

    public record VerifyPaymentRequest(
            @NotBlank String razorpayOrderId,
            @NotBlank String razorpayPaymentId,
            @NotBlank String razorpaySignature
    ) {}

    public record LocationUpdateRequest(
            @NotNull Long orderId,
            @NotNull Double latitude,
            @NotNull Double longitude,
            String eta
    ) {}
}
