// ToppingController.java
package com.example.menu_service.controller;

import com.example.menu_service.dto.ToppingRequest;
import com.example.menu_service.dto.ToppingResponse;
import com.example.menu_service.service.ToppingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/toppings")
public class ToppingController {
    private final ToppingService service;

    public ToppingController(ToppingService service) {
        this.service = service;
    }

    @GetMapping
    public List<ToppingResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ToppingResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<ToppingResponse> create(@Valid @RequestBody ToppingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public ToppingResponse update(@PathVariable Long id, @Valid @RequestBody ToppingRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}