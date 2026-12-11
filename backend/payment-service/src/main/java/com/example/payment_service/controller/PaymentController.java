package com.example.payment_service.controller;

import com.example.payment_service.entity.Payment;
import com.example.payment_service.service.PaymentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public List<Payment> getAll() {
        return paymentService.getAll();
    }

    @PostMapping
    public ResponseEntity<Payment> pay(@RequestBody Map<String, Object> body) {
        if (body.get("orderId") == null) {
            throw new IllegalArgumentException("Thiếu mã đơn hàng (orderId)!");
        }
        Long orderId = Long.valueOf(body.get("orderId").toString());
        String method = body.get("paymentMethod") != null ? body.get("paymentMethod").toString() : "CASH";
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentService.processPayment(orderId, method));
    }
}