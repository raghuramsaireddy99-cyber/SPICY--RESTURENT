package com.spicyfood.controller;

import com.spicyfood.dto.ApiDtos.CategoryRequest;
import com.spicyfood.entity.FoodCategory;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.repository.FoodCategoryRepository;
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
public class CategoryController {

    private final FoodCategoryRepository categoryRepository;

    @GetMapping("/categories")
    public ResponseEntity<List<FoodCategory>> getAll() {
        return ResponseEntity.ok(categoryRepository.findByActiveTrue());
    }

    @PostMapping("/admin/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FoodCategory> create(@Valid @RequestBody CategoryRequest req) {
        FoodCategory category = FoodCategory.builder()
                .name(req.name())
                .slug(req.name().toLowerCase().trim().replaceAll("\\s+", "-"))
                .description(req.description())
                .emoji(req.emoji())
                .active(req.active() == null || req.active())
                .build();
        return ResponseEntity.ok(categoryRepository.save(category));
    }

    @PutMapping("/admin/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FoodCategory> update(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        FoodCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        category.setName(req.name());
        category.setSlug(req.name().toLowerCase().trim().replaceAll("\\s+", "-"));
        category.setDescription(req.description());
        category.setEmoji(req.emoji());
        if (req.active() != null) category.setActive(req.active());
        return ResponseEntity.ok(categoryRepository.save(category));
    }

    @DeleteMapping("/admin/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        categoryRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Category deleted"));
    }
}
