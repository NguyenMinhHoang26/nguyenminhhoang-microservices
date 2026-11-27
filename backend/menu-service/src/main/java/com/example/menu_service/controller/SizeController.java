package com.example.menu_service.controller;

import com.example.menu_service.entity.Size;
import com.example.menu_service.service.SizeService;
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
    public List<Size> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Size getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<Size> create(@RequestBody Size size) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(size));
    }

    @PutMapping("/{id}")
    public Size update(@PathVariable Long id, @RequestBody Size size) {
        return service.update(id, size);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}