package com.spicyfood.entity;

public final class Enums {
    private Enums() {}

    public enum RoleName {
        ROLE_CUSTOMER,
        ROLE_ADMIN,
        ROLE_DELIVERY
    }

    public enum OrderStatus {
        ORDER_PLACED,
        ORDER_CONFIRMED,
        FOOD_PREPARATION,
        READY_FOR_PICKUP,
        OUT_FOR_DELIVERY,
        DELIVERED,
        CANCELLED
    }

    public enum PaymentStatus {
        PENDING,
        PAID,
        FAILED,
        REFUNDED
    }

    public enum DiscountType {
        PERCENT,
        FLAT
    }

    public enum SpiceLevel {
        NONE,
        MILD,
        MEDIUM,
        HOT,
        EXTRA_HOT
    }
}
