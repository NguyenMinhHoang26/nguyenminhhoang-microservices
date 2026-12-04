package com.example.menu_service.messaging;

import com.example.menu_service.config.RabbitMQConfig;
import com.example.menu_service.dto.OrderCreatedEventDTO;
import com.example.menu_service.entity.Drink;
import com.example.menu_service.repository.DrinkRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class OrderEventConsumer {

    private final DrinkRepository drinkRepository;

    public OrderEventConsumer(DrinkRepository drinkRepository) {
        this.drinkRepository = drinkRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.MENU_ORDER_QUEUE)
    @Transactional
    public void handleOrderCreated(OrderCreatedEventDTO event) {
        System.out.println("MenuConsumer - Nhận sự kiện đơn hàng: " + event);

        // 1. Kiểm tra tính hợp lệ của dữ liệu đầu vào
        if (event == null || event.items() == null || event.items().isEmpty()) {
            System.err.println("MenuConsumer [LỖI DỮ LIỆU]: Message rỗng hoặc không có danh sách món!");
            return;
        }

        // 2. Xử lý cập nhật tồn kho từng món trong đơn
        for (OrderCreatedEventDTO.OrderItemEventDTO item : event.items()) {
            if (item.drinkId() == null || item.quantity() == null || item.quantity() <= 0) {
                System.err.println("MenuConsumer [LỖI DỮ LIỆU]: Thông tin món không hợp lệ -> " + item);
                continue;
            }

            Drink drink = drinkRepository.findById(item.drinkId()).orElse(null);
            if (drink == null) {
                System.err.println("MenuConsumer [LỖI DỮ LIỆU]: Không tìm thấy đồ uống ID = " + item.drinkId());
                continue;
            }

            int currentStock = drink.getStockQuantity() != null ? drink.getStockQuantity() : 100;
            int newStock = Math.max(0, currentStock - item.quantity());
            drink.setStockQuantity(newStock);

            if (newStock == 0) {
            drink.setIsAvailable(false); // Sửa setAvailable -> setIsAvailable
        }

            drinkRepository.save(drink);
            System.out.println("MenuConsumer - Cập nhật món [" + drink.getName()
                    + "]: Tồn kho " + currentStock + " -> " + newStock);
        }
    }
}