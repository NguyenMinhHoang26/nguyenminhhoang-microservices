// ToppingRequest.java
package com.example.menu_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public record ToppingRequest(
        @NotBlank(message = "Tên topping không được để trống")
        String name,

        @NotNull(message = "Giá topping không được để trống")
        @PositiveOrZero(message = "Giá topping phải >= 0")
        BigDecimal price,

        Boolean isAvailable
) {}