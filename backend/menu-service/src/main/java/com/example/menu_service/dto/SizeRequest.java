// SizeRequest.java
package com.example.menu_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public record SizeRequest(
        @NotBlank(message = "Tên size không được để trống")
        String name,

        @NotNull(message = "Phụ phí size không được để trống")
        @PositiveOrZero(message = "Phụ phí size phải >= 0")
        BigDecimal extraPrice
) {}