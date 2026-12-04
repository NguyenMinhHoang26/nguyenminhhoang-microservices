package com.example.order_service.dto;

public record EmailMessageDTO(
        String orderCode,
        String customerEmail,
        String customerName,
        Double totalAmount
) {
}