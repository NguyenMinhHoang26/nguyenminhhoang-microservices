package com.example.menu_service.repository;

import com.example.menu_service.entity.Drink;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DrinkRepository extends JpaRepository<Drink, Long> {
    List<Drink> findByCategoryId(Long categoryId);

    List<Drink> findByNameContainingIgnoreCase(String keyword);

    List<Drink> findByCategoryIdAndNameContainingIgnoreCase(Long categoryId, String keyword);
}