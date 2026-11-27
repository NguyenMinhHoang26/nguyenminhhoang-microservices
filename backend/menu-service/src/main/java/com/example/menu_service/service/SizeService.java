// SizeService.java
package com.example.menu_service.service;

import com.example.menu_service.dto.SizeRequest;
import com.example.menu_service.dto.SizeResponse;
import com.example.menu_service.entity.Size;
import com.example.menu_service.exception.ResourceNotFoundException;
import com.example.menu_service.repository.SizeRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SizeService {
    private final SizeRepository repository;

    public SizeService(SizeRepository repository) {
        this.repository = repository;
    }

    public List<SizeResponse> getAll() {
        return repository.findAll().stream().map(SizeResponse::fromEntity).toList();
    }

    public SizeResponse getById(Long id) {
        Size s = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Size ID: " + id));
        return SizeResponse.fromEntity(s);
    }

    public SizeResponse create(SizeRequest req) {
        Size s = new Size();
        s.setName(req.name());
        s.setExtraPrice(req.extraPrice());
        return SizeResponse.fromEntity(repository.save(s));
    }

    public SizeResponse update(Long id, SizeRequest req) {
        Size existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Size ID: " + id));
        existing.setName(req.name());
        existing.setExtraPrice(req.extraPrice());
        return SizeResponse.fromEntity(repository.save(existing));
    }

    public void delete(Long id) {
        Size existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Size ID: " + id));
        repository.delete(existing);
    }
}