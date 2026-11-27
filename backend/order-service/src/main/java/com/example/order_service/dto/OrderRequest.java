package com.example.order_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record OrderRequest(
        @NotBlank(message = "Tên khách hàng không được để trống")
        String customerName,

        @NotBlank(message = "Số bàn không được để trống")
        String tableNumber,

        @NotEmpty(message = "Đơn hàng phải có ít nhất 1 món")
        @Valid
        List<OrderItemRequest> items
) {}