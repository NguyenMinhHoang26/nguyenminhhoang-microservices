// ToppingService.java
package com.example.menu_service.service;

import com.example.menu_service.dto.ToppingRequest;
import com.example.menu_service.dto.ToppingResponse;
import com.example.menu_service.entity.Topping;
import com.example.menu_service.exception.ResourceNotFoundException;
import com.example.menu_service.repository.ToppingRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ToppingService {
    private final ToppingRepository repository;

    public ToppingService(ToppingRepository repository) {
        this.repository = repository;
    }

    public List<ToppingResponse> getAll() {
        return repository.findAll().stream().map(ToppingResponse::fromEntity).toList();
    }

    public ToppingResponse getById(Long id) {
        Topping t = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Topping ID: " + id));
        return ToppingResponse.fromEntity(t);
    }

    public ToppingResponse create(ToppingRequest req) {
        Topping t = new Topping();
        t.setName(req.name());
        t.setPrice(req.price());
        t.setIsAvailable(req.isAvailable() != null ? req.isAvailable() : true);
        return ToppingResponse.fromEntity(repository.save(t));
    }

    public ToppingResponse update(Long id, ToppingRequest req) {
        Topping existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Topping ID: " + id));
        existing.setName(req.name());
        existing.setPrice(req.price());
        if (req.isAvailable() != null) {
            existing.setIsAvailable(req.isAvailable());
        }
        return ToppingResponse.fromEntity(repository.save(existing));
    }

    public void delete(Long id) {
        Topping existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Topping ID: " + id));
        repository.delete(existing);
    }
}