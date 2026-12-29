package com.spicyfood.repository;

import com.spicyfood.entity.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {
    List<FoodItem> findByCategoryId(Long categoryId);
    List<FoodItem> findByCategoryNameIgnoreCase(String categoryName);
    List<FoodItem> findByIsPopularTrueAndAvailableTrue();
    List<FoodItem> findByNameContainingIgnoreCase(String keyword);
}
