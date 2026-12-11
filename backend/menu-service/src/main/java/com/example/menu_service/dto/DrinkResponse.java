package com.example.menu_service.dto;

import com.example.menu_service.entity.Drink;
import java.math.BigDecimal;

public record DrinkResponse(
        Long id,
        String name,
        BigDecimal basePrice,
        String imageUrl,
        String description,
        Boolean isAvailable,
        Integer stockQuantity,
        String categoryName
) {
    public static DrinkResponse fromEntity(Drink drink) {
        return new DrinkResponse(
                drink.getId(),
                drink.getName(),
                drink.getBasePrice(),
                drink.getImageUrl(),
                drink.getDescription(),
                drink.getIsAvailable(),
                drink.getStockQuantity(),
                drink.getCategory() != null ? drink.getCategory().getName() : null
        );
    }
}