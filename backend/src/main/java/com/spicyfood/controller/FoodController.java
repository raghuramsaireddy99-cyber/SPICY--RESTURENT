package com.spicyfood.controller;

import com.spicyfood.dto.ApiDtos.FoodRequest;
import com.spicyfood.entity.Enums;
import com.spicyfood.entity.FoodCategory;
import com.spicyfood.entity.FoodItem;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.repository.FoodCategoryRepository;
import com.spicyfood.repository.FoodItemRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class FoodController {

    private final FoodItemRepository foodRepository;
    private final FoodCategoryRepository categoryRepository;

    @GetMapping("/foods")
    public ResponseEntity<List<FoodItem>> getFoods(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(foodRepository.findByNameContainingIgnoreCase(search));
        }
        if (category != null && !category.isBlank() && !category.equalsIgnoreCase("All")) {
            return ResponseEntity.ok(foodRepository.findByCategoryNameIgnoreCase(category));
        }
        return ResponseEntity.ok(foodRepository.findAll());
    }

    @GetMapping("/foods/{id}")
    public ResponseEntity<FoodItem> getFood(@PathVariable Long id) {
        return ResponseEntity.ok(foodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found: " + id)));
    }

    @PostMapping("/admin/foods")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FoodItem> createFood(@Valid @RequestBody FoodRequest req) {
        FoodCategory category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + req.categoryId()));

        FoodItem food = FoodItem.builder()
                .name(req.name())
                .description(req.description())
                .price(req.price())
                .originalPrice(req.originalPrice() != null ? req.originalPrice() : req.price())
                .imageUrl(req.imageUrl())
                .spiceLevel(req.spiceLevel() != null ? req.spiceLevel() : Enums.SpiceLevel.MEDIUM)
                .isVeg(Boolean.TRUE.equals(req.isVeg()))
                .isPopular(Boolean.TRUE.equals(req.isPopular()))
                .available(req.available() == null || req.available())
                .prepTime(req.prepTime() != null ? req.prepTime() : "20 mins")
                .category(category)
                .build();
        return ResponseEntity.ok(foodRepository.save(food));
    }

    @PutMapping("/admin/foods/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FoodItem> updateFood(@PathVariable Long id, @Valid @RequestBody FoodRequest req) {
        FoodItem food = foodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found: " + id));
        FoodCategory category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + req.categoryId()));

        food.setName(req.name());
        food.setDescription(req.description());
        food.setPrice(req.price());
        food.setOriginalPrice(req.originalPrice() != null ? req.originalPrice() : req.price());
        food.setImageUrl(req.imageUrl());
        if (req.spiceLevel() != null) food.setSpiceLevel(req.spiceLevel());
        if (req.isVeg() != null) food.setIsVeg(req.isVeg());
        if (req.isPopular() != null) food.setIsPopular(req.isPopular());
        if (req.available() != null) food.setAvailable(req.available());
        if (req.prepTime() != null) food.setPrepTime(req.prepTime());
        food.setCategory(category);
        return ResponseEntity.ok(foodRepository.save(food));
    }

    @DeleteMapping("/admin/foods/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteFood(@PathVariable Long id) {
        foodRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Food item deleted"));
    }
}
