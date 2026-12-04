package com.example.order_service.controller;

import com.example.order_service.dto.EmailMessageDTO;
import com.example.order_service.messaging.EmailProducer;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;

    public AsyncDemoController(EmailProducer emailProducer) {
        this.emailProducer = emailProducer;
    }

    @PostMapping("/order")
    public String createOrder(@RequestBody EmailMessageDTO request) throws InterruptedException {
        System.out.println("Bắt đầu đặt hàng - Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000);
        System.out.println("Lưu đơn hàng thành công");

        emailProducer.sendEmailMessage(request);

        System.out.println("Trả Response cho Client");
        return "Đặt hàng thành công cho mã đơn: " + request.orderCode();
    }
}