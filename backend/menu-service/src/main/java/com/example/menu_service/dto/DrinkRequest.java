package com.example.menu_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record DrinkRequest(
        @NotBlank(message = "Tên đồ uống không được để trống")
        String name,

        @NotNull(message = "Giá cơ bản không được để trống")
        @Positive(message = "Giá cơ bản phải lớn hơn 0")
        BigDecimal basePrice,

        String imageUrl,
        String description,
        Boolean isAvailable,

        @NotNull(message = "Danh mục (categoryId) không được để trống")
        Long categoryId
) {}