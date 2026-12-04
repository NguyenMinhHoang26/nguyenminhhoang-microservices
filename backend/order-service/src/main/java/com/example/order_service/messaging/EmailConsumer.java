package com.example.order_service.messaging;

import com.example.order_service.config.RabbitMQConfig;
import com.example.order_service.dto.EmailMessageDTO;
import com.example.order_service.service.EmailService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EmailConsumer {

    private final EmailService emailService;

    public EmailConsumer(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void receiveMessage(EmailMessageDTO message) throws InterruptedException {
        System.out.println("Consumer - Nhận JSON Message:");
        System.out.println(" + Mã đơn: " + message.orderCode());
        System.out.println(" + Khách hàng: " + message.customerName() + " (" + message.customerEmail() + ")");
        System.out.println(" + Tổng tiền: " + message.totalAmount() + " VNĐ");
        emailService.sendEmail();
    }
}