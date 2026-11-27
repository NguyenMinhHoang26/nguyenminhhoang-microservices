package com.example.menu_service.controller;

import com.example.menu_service.entity.Topping;
import com.example.menu_service.service.ToppingService;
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
    public List<Topping> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Topping getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<Topping> create(@RequestBody Topping topping) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(topping));
    }

    @PutMapping("/{id}")
    public Topping update(@PathVariable Long id, @RequestBody Topping topping) {
        return service.update(id, topping);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}