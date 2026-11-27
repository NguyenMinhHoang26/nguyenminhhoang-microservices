package com.example.order_service.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record OrderItemRequest(
        @NotNull(message = "drinkId không được để trống")
        Long drinkId,

        Long sizeId,
        List<Long> toppingIds,

        @NotNull(message = "Số lượng không được để trống")
        @Min(value = 1, message = "Số lượng tối thiểu là 1")
        Integer quantity
) {}