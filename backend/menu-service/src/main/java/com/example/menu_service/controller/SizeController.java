// SizeController.java
package com.example.menu_service.controller;

import com.example.menu_service.dto.SizeRequest;
import com.example.menu_service.dto.SizeResponse;
import com.example.menu_service.service.SizeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/sizes")
public class SizeController {
    private final SizeService service;

    public SizeController(SizeService service) {
        this.service = service;
    }

    @GetMapping
    public List<SizeResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public SizeResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<SizeResponse> create(@Valid @RequestBody SizeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public SizeResponse update(@PathVariable Long id, @Valid @RequestBody SizeRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}