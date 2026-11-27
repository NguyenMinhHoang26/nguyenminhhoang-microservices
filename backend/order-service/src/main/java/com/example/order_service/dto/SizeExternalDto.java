package com.example.order_service.dto;

import java.math.BigDecimal;

public record SizeExternalDto(
        Long id,
        String name,
        BigDecimal extraPrice
) {}