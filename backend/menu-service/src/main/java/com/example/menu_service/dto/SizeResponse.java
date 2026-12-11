package com.example.menu_service.dto;

import com.example.menu_service.entity.Size;
import java.math.BigDecimal;

public record SizeResponse(
        Long id,
        String name,
        BigDecimal extraPrice
) {
    public static SizeResponse fromEntity(Size size) {
        return new SizeResponse(
                size.getId(),
                size.getName(),
                size.getExtraPrice()
        );
    }
}