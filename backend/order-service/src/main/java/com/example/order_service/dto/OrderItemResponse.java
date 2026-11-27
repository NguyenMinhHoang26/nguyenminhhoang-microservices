// OrderItemResponse.java
package com.example.order_service.dto;

import com.example.order_service.entity.OrderItem;
import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        Long drinkId,
        String drinkName,
        String sizeName,
        String toppingNames,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal
) {
    public static OrderItemResponse fromEntity(OrderItem item) {
        return new OrderItemResponse(
                item.getId(),
                item.getDrinkId(),
                item.getDrinkName(),
                item.getSizeName(),
                item.getToppingNames(),
                item.getQuantity(),
                item.getUnitPrice(),
                item.getSubtotal()
        );
    }
}