package com.example.menu_service.controller;

import com.example.menu_service.entity.Drink;
import com.example.menu_service.service.DrinkService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/drinks")
public class DrinkController {
    private final DrinkService service;

    public DrinkController(DrinkService service) {
        this.service = service;
    }

    @GetMapping
    public List<Drink> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Drink getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<Drink> create(@RequestBody Drink drink) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(drink));
    }

    @PutMapping("/{id}")
    public Drink update(@PathVariable Long id, @RequestBody Drink drink) {
        return service.update(id, drink);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}