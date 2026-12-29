package com.spicyfood.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "restaurant_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RestaurantSettings extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "restaurant_name", nullable = false, length = 120)
    private String restaurantName;

    @Column(length = 200)
    private String tagline;

    @Column(name = "logo_url", length = 400)
    private String logoUrl;

    @Column(length = 30)
    private String phone;

    @Column(length = 120)
    private String email;

    @Column(length = 400)
    private String address;

    @Column(name = "opening_hours", length = 120)
    private String openingHours;

    @Column(name = "gst_number", length = 30)
    private String gstNumber;

    private Double latitude;
    private Double longitude;
}
