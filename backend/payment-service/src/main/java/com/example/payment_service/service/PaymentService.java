package com.example.payment_service.service;

import com.example.payment_service.config.RabbitMQConfig;
import com.example.payment_service.entity.Payment;
import com.example.payment_service.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private final PaymentRepository paymentRepository;
    private final RabbitTemplate rabbitTemplate;
    private final RestClient restClient;

    public PaymentService(PaymentRepository paymentRepository,
                          RabbitTemplate rabbitTemplate,
                          @Value("${services.order.url}") String orderServiceUrl) {
        this.paymentRepository = paymentRepository;
        this.rabbitTemplate = rabbitTemplate;
        this.restClient = RestClient.builder().baseUrl(orderServiceUrl).build();
    }

    public List<Payment> getAll() {
        return paymentRepository.findAll();
    }

    public Payment processPayment(Long orderId, String paymentMethod) {
        if (paymentRepository.findByOrderId(orderId).isPresent()) {
            throw new IllegalArgumentException("Đơn hàng ID " + orderId + " đã được thanh toán trước đó!");
        }

        // 1. Giao tiếp đồng bộ (RestClient): Lấy thông tin đơn hàng từ order-service (8082)
        @SuppressWarnings("unchecked")
        Map<String, Object> orderData = restClient.get()
                .uri("/api/orders/{id}", orderId)
                .retrieve()
                .body(Map.class);

        if (orderData == null || orderData.get("totalAmount") == null) {
            throw new IllegalArgumentException("Không tìm thấy thông tin đơn hàng ID: " + orderId);
        }

        BigDecimal amount = new BigDecimal(orderData.get("totalAmount").toString());

        Payment payment = new Payment();
        payment.setOrderId(orderId);
        payment.setAmount(amount);
        payment.setPaymentMethod(paymentMethod != null ? paymentMethod.toUpperCase() : "CASH");
        payment.setPaymentStatus("COMPLETED");
        payment.setTransactionCode("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        Payment saved = paymentRepository.save(payment);
        log.info("Đã lưu giao dịch thanh toán {} cho đơn ID={}", saved.getTransactionCode(), orderId);

        // 2. Giao tiếp bất đồng bộ (RabbitMQ): Báo sang order-service cập nhật status = PAID
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.PAYMENT_EXCHANGE,
                RabbitMQConfig.PAYMENT_COMPLETED_ROUTING_KEY,
                Map.of("orderId", orderId, "transactionCode", saved.getTransactionCode(), "status", "PAID")
        );

        return saved;
    }
}