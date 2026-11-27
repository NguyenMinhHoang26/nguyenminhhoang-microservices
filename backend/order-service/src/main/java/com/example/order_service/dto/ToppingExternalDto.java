package com.example.order_service.dto;

import java.math.BigDecimal;

public record ToppingExternalDto(
        Long id,
        String name,
        BigDecimal price,
        Boolean isAvailable
) {}