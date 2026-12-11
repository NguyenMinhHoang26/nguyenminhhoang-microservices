package com.example.menu_service.controller;

import com.example.menu_service.dto.DrinkRequest;
import com.example.menu_service.dto.DrinkResponse;
import com.example.menu_service.service.DrinkService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/drinks")
@CrossOrigin(origins = "*")
public class DrinkController {
    private final DrinkService service;

    public DrinkController(DrinkService service) {
        this.service = service;
    }

    @GetMapping
    public List<DrinkResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/search")
    public List<DrinkResponse> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId) {
        return service.search(keyword, categoryId);
    }

    @GetMapping("/{id}")
    public DrinkResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<DrinkResponse> create(@Valid @RequestBody DrinkRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public DrinkResponse update(@PathVariable Long id, @Valid @RequestBody DrinkRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}