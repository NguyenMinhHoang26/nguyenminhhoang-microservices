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
        Long categoryId,
        String categoryName
) {
    public static DrinkResponse fromEntity(Drink d) {
        return new DrinkResponse(
                d.getId(),
                d.getName(),
                d.getBasePrice(),
                d.getImageUrl(),
                d.getDescription(),
                d.getIsAvailable(),
                d.getCategory() != null ? d.getCategory().getId() : null,
                d.getCategory() != null ? d.getCategory().getName() : null
        );
    }
}