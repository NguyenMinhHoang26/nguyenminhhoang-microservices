// ToppingResponse.java
package com.example.menu_service.dto;

import com.example.menu_service.entity.Topping;
import java.math.BigDecimal;

public record ToppingResponse(Long id, String name, BigDecimal price, Boolean isAvailable) {
    public static ToppingResponse fromEntity(Topping t) {
        return new ToppingResponse(t.getId(), t.getName(), t.getPrice(), t.getIsAvailable());
    }
}