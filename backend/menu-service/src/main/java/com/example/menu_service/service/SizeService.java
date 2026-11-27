package com.example.menu_service.service;

import com.example.menu_service.entity.Size;
import com.example.menu_service.repository.SizeRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SizeService {
    private final SizeRepository repository;

    public SizeService(SizeRepository repository) {
        this.repository = repository;
    }

    public List<Size> getAll() {
        return repository.findAll();
    }

    public Size getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy Size ID: " + id));
    }

    public Size create(Size size) {
        return repository.save(size);
    }

    public Size update(Long id, Size details) {
        Size existing = getById(id);
        existing.setName(details.getName());
        existing.setExtraPrice(details.getExtraPrice());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Size existing = getById(id);
        repository.delete(existing);
    }
}