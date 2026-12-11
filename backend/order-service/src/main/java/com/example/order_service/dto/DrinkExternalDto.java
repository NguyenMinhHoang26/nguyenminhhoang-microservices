package com.example.order_service.dto;

import java.math.BigDecimal;

public record DrinkExternalDto(
        Long id,
        String name,
        BigDecimal basePrice,
        Boolean isAvailable,
        Integer stockQuantity
) {
}