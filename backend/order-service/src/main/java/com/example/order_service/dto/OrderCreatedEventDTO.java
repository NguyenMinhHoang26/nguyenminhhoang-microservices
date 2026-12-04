package com.example.order_service.dto;

import java.util.List;

public record OrderCreatedEventDTO(
        Long orderId,
        String orderCode,
        List<OrderItemEventDTO> items
) {
    public record OrderItemEventDTO(
            Long drinkId,
            Integer quantity
    ) {}
}