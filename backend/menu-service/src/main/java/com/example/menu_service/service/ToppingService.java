package com.example.menu_service.service;

import com.example.menu_service.entity.Topping;
import com.example.menu_service.repository.ToppingRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ToppingService {
    private final ToppingRepository repository;

    public ToppingService(ToppingRepository repository) {
        this.repository = repository;
    }

    public List<Topping> getAll() {
        return repository.findAll();
    }

    public Topping getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy Topping ID: " + id));
    }

    public Topping create(Topping topping) {
        return repository.save(topping);
    }

    public Topping update(Long id, Topping details) {
        Topping existing = getById(id);
        existing.setName(details.getName());
        existing.setPrice(details.getPrice());
        existing.setIsAvailable(details.getIsAvailable());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Topping existing = getById(id);
        repository.delete(existing);
    }
}