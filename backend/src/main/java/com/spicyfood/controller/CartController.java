package com.spicyfood.controller;

import com.spicyfood.dto.ApiDtos.CartRequest;
import com.spicyfood.entity.Cart;
import com.spicyfood.entity.CartItem;
import com.spicyfood.entity.FoodItem;
import com.spicyfood.entity.User;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.repository.CartRepository;
import com.spicyfood.repository.FoodItemRepository;
import com.spicyfood.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final FoodItemRepository foodRepository;

    @GetMapping
    public ResponseEntity<Cart> getCart(Authentication auth) {
        return ResponseEntity.ok(getOrCreateCart(auth.getName()));
    }

    @PostMapping("/add")
    public ResponseEntity<Cart> addToCart(Authentication auth, @Valid @RequestBody CartRequest req) {
        Cart cart = getOrCreateCart(auth.getName());
        FoodItem food = foodRepository.findById(req.foodId())
                .orElseThrow(() -> new ResourceNotFoundException("Food not found: " + req.foodId()));

        cart.getItems().stream()
                .filter(i -> i.getFoodItem().getId().equals(req.foodId()))
                .findFirst()
                .ifPresentOrElse(
                        i -> i.setQuantity(i.getQuantity() + req.quantity()),
                        () -> cart.getItems().add(CartItem.builder().cart(cart).foodItem(food).quantity(req.quantity()).build())
                );
        return ResponseEntity.ok(cartRepository.save(cart));
    }

    @PutMapping("/update")
    public ResponseEntity<Cart> updateCart(Authentication auth, @Valid @RequestBody CartRequest req) {
        Cart cart = getOrCreateCart(auth.getName());
        cart.getItems().stream()
                .filter(i -> i.getFoodItem().getId().equals(req.foodId()))
                .findFirst()
                .ifPresent(i -> i.setQuantity(req.quantity()));
        return ResponseEntity.ok(cartRepository.save(cart));
    }

    @DeleteMapping("/remove/{id}")
    public ResponseEntity<Cart> removeItem(Authentication auth, @PathVariable Long id) {
        Cart cart = getOrCreateCart(auth.getName());
        cart.getItems().removeIf(i -> i.getFoodItem().getId().equals(id) || i.getId().equals(id));
        return ResponseEntity.ok(cartRepository.save(cart));
    }

    private Cart getOrCreateCart(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return cartRepository.findByUser(user)
                .orElseGet(() -> cartRepository.save(Cart.builder().user(user).build()));
    }
}
