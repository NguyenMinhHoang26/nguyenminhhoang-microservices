package com.example.menu_service.service;

import com.example.menu_service.entity.Category;
import com.example.menu_service.entity.Drink;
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

    public List<Drink> getAll() {
        return drinkRepository.findAll();
    }

    public Drink getById(Long id) {
        return drinkRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đồ uống ID: " + id));
    }

    public Drink create(Drink drink) {
        if (drink.getCategory() != null && drink.getCategory().getId() != null) {
            Category category = categoryRepository.findById(drink.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy danh mục ID: " + drink.getCategory().getId()));
            drink.setCategory(category);
        }
        return drinkRepository.save(drink);
    }

    public Drink update(Long id, Drink details) {
        Drink existing = getById(id);
        existing.setName(details.getName());
        existing.setBasePrice(details.getBasePrice());
        existing.setImageUrl(details.getImageUrl());
        existing.setDescription(details.getDescription());
        existing.setIsAvailable(details.getIsAvailable());

        if (details.getCategory() != null && details.getCategory().getId() != null) {
            Category category = categoryRepository.findById(details.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy danh mục ID: " + details.getCategory().getId()));
            existing.setCategory(category);
        }
        return drinkRepository.save(existing);
    }

    public void delete(Long id) {
        Drink existing = getById(id);
        drinkRepository.delete(existing);
    }
}