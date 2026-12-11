package com.example.menu_service.messaging;

import com.example.menu_service.config.RabbitMQConfig;
import com.example.menu_service.dto.OrderCreatedEventDTO;
import com.example.menu_service.repository.DrinkRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class OrderEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(OrderEventConsumer.class);
    private final DrinkRepository drinkRepository;

    public OrderEventConsumer(DrinkRepository drinkRepository) {
        this.drinkRepository = drinkRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.MENU_ORDER_QUEUE)
    @Transactional
    public void handleOrderCreated(OrderCreatedEventDTO event) {
        log.info("[RabbitMQ] Nhận sự kiện đơn hàng mới: {} (ID={})", event.orderCode(), event.orderId());

        if (event.items() == null) return;

        for (OrderCreatedEventDTO.OrderItemEventDTO item : event.items()) {
            drinkRepository.findById(item.drinkId()).ifPresent(drink -> {
                int currentStock = drink.getStockQuantity() != null ? drink.getStockQuantity() : 0;
                int newStock = Math.max(0, currentStock - item.quantity());
                drink.setStockQuantity(newStock);
                if (newStock == 0) {
                    drink.setIsAvailable(false);
                }
                drinkRepository.save(drink);
                log.info("Đã trừ tồn kho món '{}' (ID={}): {} -> {}",
                        drink.getName(), drink.getId(), currentStock, newStock);
            });
        }
    }
}