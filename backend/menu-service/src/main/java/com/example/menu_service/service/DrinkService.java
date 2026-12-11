package com.example.menu_service.service;

import com.example.menu_service.dto.DrinkRequest;
import com.example.menu_service.dto.DrinkResponse;
import com.example.menu_service.entity.Category;
import com.example.menu_service.entity.Drink;
import com.example.menu_service.exception.ResourceNotFoundException;
import com.example.menu_service.repository.CategoryRepository;
import com.example.menu_service.repository.DrinkRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DrinkService {
    private final DrinkRepository drinkRepository;
    private final CategoryRepository categoryRepository;

    public DrinkService(DrinkRepository drinkRepository, CategoryRepository categoryRepository) {
        this.drinkRepository = drinkRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<DrinkResponse> getAll() {
        return drinkRepository.findAll().stream().map(DrinkResponse::fromEntity).toList();
    }

    public List<DrinkResponse> search(String keyword, Long categoryId) {
        List<Drink> drinks;
        boolean hasKeyword = keyword != null && !keyword.isBlank();

        if (categoryId != null && hasKeyword) {
            drinks = drinkRepository.findByCategoryIdAndNameContainingIgnoreCase(categoryId, keyword.trim());
        } else if (categoryId != null) {
            drinks = drinkRepository.findByCategoryId(categoryId);
        } else if (hasKeyword) {
            drinks = drinkRepository.findByNameContainingIgnoreCase(keyword.trim());
        } else {
            drinks = drinkRepository.findAll();
        }

        return drinks.stream().map(DrinkResponse::fromEntity).toList();
    }

    public DrinkResponse getById(Long id) {
        Drink d = drinkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đồ uống ID: " + id));
        return DrinkResponse.fromEntity(d);
    }

    public DrinkResponse create(DrinkRequest req) {
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + req.categoryId()));

        Drink d = new Drink();
        d.setName(req.name());
        d.setBasePrice(req.basePrice());
        d.setImageUrl(req.imageUrl());
        d.setDescription(req.description());
        d.setIsAvailable(req.isAvailable() != null ? req.isAvailable() : true);
        d.setCategory(category);

        return DrinkResponse.fromEntity(drinkRepository.save(d));
    }

    public DrinkResponse update(Long id, DrinkRequest req) {
        Drink existing = drinkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đồ uống ID: " + id));
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + req.categoryId()));

        existing.setName(req.name());
        existing.setBasePrice(req.basePrice());
        existing.setImageUrl(req.imageUrl());
        existing.setDescription(req.description());
        if (req.isAvailable() != null) {
            existing.setIsAvailable(req.isAvailable());
        }
        existing.setCategory(category);

        return DrinkResponse.fromEntity(drinkRepository.save(existing));
    }

    public void delete(Long id) {
        Drink existing = drinkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đồ uống ID: " + id));
        drinkRepository.delete(existing);
    }
}