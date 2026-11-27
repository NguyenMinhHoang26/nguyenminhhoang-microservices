// OrderResponse.java
package com.example.order_service.dto;

import com.example.order_service.entity.Order;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String customerName,
        String tableNumber,
        BigDecimal totalAmount,
        String status,
        LocalDateTime createdAt,
        List<OrderItemResponse> items
) {
    public static OrderResponse fromEntity(Order o) {
        List<OrderItemResponse> itemDtos = o.getItems() == null ? List.of() :
                o.getItems().stream().map(OrderItemResponse::fromEntity).toList();
        return new OrderResponse(
                o.getId(),
                o.getCustomerName(),
                o.getTableNumber(),
                o.getTotalAmount(),
                o.getStatus(),
                o.getCreatedAt(),
                itemDtos
        );
    }
}