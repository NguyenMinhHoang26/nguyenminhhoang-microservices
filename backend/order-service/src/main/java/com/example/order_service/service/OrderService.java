package com.example.order_service.service;

import com.example.order_service.client.MenuClient;
import com.example.order_service.dto.*;
import com.example.order_service.entity.Order;
import com.example.order_service.entity.OrderItem;
import com.example.order_service.exception.ResourceNotFoundException;
import com.example.order_service.messaging.OrderEventProducer;
import com.example.order_service.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final MenuClient menuClient;
    private final OrderEventProducer orderEventProducer;

    public OrderService(OrderRepository orderRepository,
                        MenuClient menuClient,
                        OrderEventProducer orderEventProducer) {
        this.orderRepository = orderRepository;
        this.menuClient = menuClient;
        this.orderEventProducer = orderEventProducer;
    }

    public List<OrderResponse> getAll() {
        return orderRepository.findAll().stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    public List<OrderResponse> search(String status, String customerName) {
        List<Order> orders;
        boolean hasStatus = status != null && !status.isBlank();
        boolean hasCustomer = customerName != null && !customerName.isBlank();

        if (hasStatus && hasCustomer) {
            orders = orderRepository.findByStatusAndCustomerNameContainingIgnoreCaseOrderByIdDesc(
                    status.trim().toUpperCase(), customerName.trim());
        } else if (hasStatus) {
            orders = orderRepository.findByStatusOrderByIdDesc(status.trim().toUpperCase());
        } else if (hasCustomer) {
            orders = orderRepository.findByCustomerNameContainingIgnoreCaseOrderByIdDesc(customerName.trim());
        } else {
            orders = orderRepository.findAll();
        }

        return orders.stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    public OrderResponse getById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng ID: " + id));
        return OrderResponse.fromEntity(order);
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        Order order = new Order();
        order.setCustomerName(request.customerName());
        order.setTableNumber(request.tableNumber());
        order.setStatus("PENDING");

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemRequest itemReq : request.items()) {
            // 1. Gọi sang menu-service lấy thông tin đồ uống
            DrinkExternalDto drink = menuClient.getDrinkById(itemReq.drinkId());
            if (Boolean.FALSE.equals(drink.isAvailable())) {
                throw new IllegalArgumentException("Món '" + drink.name() + "' hiện đã hết hàng!");
            }
            if (drink.stockQuantity() != null && itemReq.quantity() > drink.stockQuantity()) {
                throw new IllegalArgumentException("Món '" + drink.name() + "' chỉ còn " + drink.stockQuantity() + " ly!");
            }

            BigDecimal unitPrice = drink.basePrice();
            String sizeName = "Mặc định";

            // 2. Nếu có chọn size, gọi sang menu-service lấy phụ phí size
            if (itemReq.sizeId() != null) {
                SizeExternalDto size = menuClient.getSizeById(itemReq.sizeId());
                sizeName = size.name();
                unitPrice = unitPrice.add(size.extraPrice());
            }

            // 3. Nếu có chọn topping, gọi sang menu-service cộng dồn giá topping
            List<String> toppingNameList = new ArrayList<>();
            if (itemReq.toppingIds() != null && !itemReq.toppingIds().isEmpty()) {
                for (Long toppingId : itemReq.toppingIds()) {
                    ToppingExternalDto topping = menuClient.getToppingById(toppingId);
                    toppingNameList.add(topping.name());
                    unitPrice = unitPrice.add(topping.price());
                }
            }

            // 4. Tính thành tiền từng món và cộng vào tổng hóa đơn
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.quantity()));
            totalAmount = totalAmount.add(subtotal);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setDrinkId(drink.id());
            orderItem.setDrinkName(drink.name());
            orderItem.setSizeName(sizeName);
            orderItem.setToppingNames(toppingNameList.isEmpty() ? "Không có" : String.join(", ", toppingNameList));
            orderItem.setQuantity(itemReq.quantity());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setSubtotal(subtotal);

            order.getItems().add(orderItem);
        }

        order.setTotalAmount(totalAmount);
        Order savedOrder = orderRepository.save(order);

        // 5. Gửi sự kiện đặt hàng bất đồng bộ qua RabbitMQ sang menu-service
        List<OrderCreatedEventDTO.OrderItemEventDTO> eventItems = request.items().stream()
                .map(item -> new OrderCreatedEventDTO.OrderItemEventDTO(item.drinkId(), item.quantity()))
                .toList();

        OrderCreatedEventDTO event = new OrderCreatedEventDTO(
                savedOrder.getId(),
                "ORD-" + savedOrder.getId(),
                eventItems
        );
        orderEventProducer.publishOrderCreated(event);

        return OrderResponse.fromEntity(savedOrder);
    }

    public OrderResponse updateStatus(Long id, String status) {
        Order existing = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng ID: " + id));
        existing.setStatus(status);
        return OrderResponse.fromEntity(orderRepository.save(existing));
    }

    public void delete(Long id) {
        Order existing = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng ID: " + id));
        orderRepository.delete(existing);
    }
}