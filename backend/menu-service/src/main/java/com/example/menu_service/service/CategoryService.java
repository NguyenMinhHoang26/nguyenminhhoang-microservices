package com.example.menu_service.service;

import com.example.menu_service.entity.Category;
import com.example.menu_service.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CategoryService {
    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {
        this.repository = repository;
    }

    public List<Category> getAll() {
        return repository.findAll();
    }

    public Category getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy danh mục ID: " + id));
    }

    public Category create(Category category) {
        return repository.save(category);
    }

    public Category update(Long id, Category details) {
        Category existing = getById(id);
        existing.setName(details.getName());
        existing.setDescription(details.getDescription());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Category existing = getById(id);
        repository.delete(existing);
    }
}