package com.spicyfood.config;

import com.spicyfood.entity.*;
import com.spicyfood.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final FoodCategoryRepository categoryRepository;
    private final FoodItemRepository foodRepository;
    private final CouponRepository couponRepository;
    private final RestaurantSettingsRepository settingsRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        Role custRole = roleRepository.findByName(Enums.RoleName.ROLE_CUSTOMER)
                .orElseGet(() -> roleRepository.save(Role.builder().name(Enums.RoleName.ROLE_CUSTOMER).build()));
        Role adminRole = roleRepository.findByName(Enums.RoleName.ROLE_ADMIN)
                .orElseGet(() -> roleRepository.save(Role.builder().name(Enums.RoleName.ROLE_ADMIN).build()));
        roleRepository.findByName(Enums.RoleName.ROLE_DELIVERY)
                .orElseGet(() -> roleRepository.save(Role.builder().name(Enums.RoleName.ROLE_DELIVERY).build()));

        if (!userRepository.existsByEmail("admin@spicyfood.in")) {
            userRepository.save(User.builder()
                    .fullName("Rajesh Kumar (Admin)")
                    .email("admin@spicyfood.in")
                    .mobileNumber("+919876543210")
                    .password(passwordEncoder.encode("admin123"))
                    .address("SPICY FOOD HQ, Banjara Hills, Hyderabad")
                    .active(true)
                    .roles(Set.of(adminRole))
                    .build());
            log.info("Seeded default admin account: admin@spicyfood.in / admin123");
        }

        if (!userRepository.existsByEmail("customer@spicyfood.in")) {
            userRepository.save(User.builder()
                    .fullName("Aarav Patel")
                    .email("customer@spicyfood.in")
                    .mobileNumber("+919876500001")
                    .password(passwordEncoder.encode("customer123"))
                    .address("Plot 18, Jubilee Hills Colony, Hyderabad 500033")
                    .active(true)
                    .roles(Set.of(custRole))
                    .build());
        }

        if (categoryRepository.count() == 0) {
            FoodCategory starters = categoryRepository.save(FoodCategory.builder().name("Starters").slug("starters").emoji("🍗").description("Crispy sizzling appetizers").build());
            FoodCategory main = categoryRepository.save(FoodCategory.builder().name("Main Course").slug("main-course").emoji("🍛").description("Rich Indian curries").build());
            FoodCategory biryani = categoryRepository.save(FoodCategory.builder().name("Biryani").slug("biryani").emoji("🍲").description("Dum cooked basmati biryani").build());
            FoodCategory chinese = categoryRepository.save(FoodCategory.builder().name("Chinese").slug("chinese").emoji("🍜").description("Wok-tossed Indo-Chinese").build());
            FoodCategory fast = categoryRepository.save(FoodCategory.builder().name("Fast Food").slug("fast-food").emoji("🍕").description("Pizzas, burgers & sides").build());
            FoodCategory bev = categoryRepository.save(FoodCategory.builder().name("Beverages").slug("beverages").emoji("🥤").description("Fresh juices & coolers").build());
            categoryRepository.save(FoodCategory.builder().name("Desserts").slug("desserts").emoji("🍨").description("Sweet royal endings").build());

            foodRepository.save(FoodItem.builder().name("Chicken Biryani").category(biryani).price(BigDecimal.valueOf(299)).originalPrice(BigDecimal.valueOf(349)).isPopular(true).isVeg(false).spiceLevel(Enums.SpiceLevel.HOT).prepTime("25 mins").description("Authentic Hyderabadi Dum Chicken Biryani with raita & salan.").build());
            foodRepository.save(FoodItem.builder().name("Veg Biryani").category(biryani).price(BigDecimal.valueOf(229)).originalPrice(BigDecimal.valueOf(269)).isPopular(true).isVeg(true).spiceLevel(Enums.SpiceLevel.MEDIUM).prepTime("20 mins").description("Fragrant saffron vegetable dum biryani with cashews.").build());
            foodRepository.save(FoodItem.builder().name("Chicken Fried Rice").category(chinese).price(BigDecimal.valueOf(219)).isPopular(true).isVeg(false).spiceLevel(Enums.SpiceLevel.MEDIUM).prepTime("18 mins").description("Smoky wok-tossed chicken fried rice.").build());
            foodRepository.save(FoodItem.builder().name("Paneer Butter Masala").category(main).price(BigDecimal.valueOf(269)).isPopular(true).isVeg(true).spiceLevel(Enums.SpiceLevel.MILD).prepTime("22 mins").description("Velvety tomato cashew butter gravy with malai paneer.").build());
            foodRepository.save(FoodItem.builder().name("Chicken 65").category(starters).price(BigDecimal.valueOf(249)).isPopular(true).isVeg(false).spiceLevel(Enums.SpiceLevel.EXTRA_HOT).prepTime("15 mins").description("Crispy fiery South Indian chicken bites with curry leaves.").build());
            foodRepository.save(FoodItem.builder().name("Pizza").category(fast).price(BigDecimal.valueOf(329)).isPopular(true).isVeg(false).spiceLevel(Enums.SpiceLevel.MEDIUM).prepTime("20 mins").description("Wood-fired Tandoori Spice Pizza with mozzarella.").build());
            foodRepository.save(FoodItem.builder().name("Burgers").category(fast).price(BigDecimal.valueOf(189)).isPopular(true).isVeg(false).spiceLevel(Enums.SpiceLevel.HOT).prepTime("15 mins").description("Double crispy spicy chicken brioche burger.").build());
            foodRepository.save(FoodItem.builder().name("Fresh Juices").category(bev).price(BigDecimal.valueOf(119)).isPopular(true).isVeg(true).spiceLevel(Enums.SpiceLevel.NONE).prepTime("7 mins").description("100% cold-pressed seasonal fruit juice trio.").build());
        }

        if (couponRepository.count() == 0) {
            couponRepository.save(Coupon.builder().code("SPICY25").title("Welcome Spice Feast").description("25% off orders above Rs. 399").discountType(Enums.DiscountType.PERCENT).discountValue(BigDecimal.valueOf(25)).maxDiscount(BigDecimal.valueOf(150)).minOrderAmount(BigDecimal.valueOf(399)).expiryDate(LocalDate.now().plusMonths(6)).build());
            couponRepository.save(Coupon.builder().code("BIRYANI100").title("Biryani Bonanza").description("Flat Rs. 100 off above Rs. 499").discountType(Enums.DiscountType.FLAT).discountValue(BigDecimal.valueOf(100)).minOrderAmount(BigDecimal.valueOf(499)).expiryDate(LocalDate.now().plusMonths(6)).build());
        }

        if (settingsRepository.count() == 0) {
            settingsRepository.save(RestaurantSettings.builder()
                    .restaurantName("SPICY FOOD")
                    .tagline("Taste the Real Spice, Enjoy the Real Flavour")
                    .phone("+91 98765 43210")
                    .email("hello@spicyfood.in")
                    .address("42 Spice Avenue, Banjara Hills, Hyderabad 500034")
                    .openingHours("Mon – Sun: 11:00 AM – 11:30 PM")
                    .gstNumber("36AABCS1234F1Z5")
                    .latitude(17.4126)
                    .longitude(78.4482)
                    .build());
        }
    }
}
