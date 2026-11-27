// CategoryService.java
package com.example.menu_service.service;

import com.example.menu_service.dto.CategoryRequest;
import com.example.menu_service.dto.CategoryResponse;
import com.example.menu_service.entity.Category;
import com.example.menu_service.exception.ResourceNotFoundException;
import com.example.menu_service.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CategoryService {
    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {
        this.repository = repository;
    }

    public List<CategoryResponse> getAll() {
        return repository.findAll().stream().map(CategoryResponse::fromEntity).toList();
    }

    public CategoryResponse getById(Long id) {
        Category c = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + id));
        return CategoryResponse.fromEntity(c);
    }

    public CategoryResponse create(CategoryRequest req) {
        Category c = new Category();
        c.setName(req.name());
        c.setDescription(req.description());
        return CategoryResponse.fromEntity(repository.save(c));
    }

    public CategoryResponse update(Long id, CategoryRequest req) {
        Category existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + id));
        existing.setName(req.name());
        existing.setDescription(req.description());
        return CategoryResponse.fromEntity(repository.save(existing));
    }

    public void delete(Long id) {
        Category existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + id));
        repository.delete(existing);
    }
}