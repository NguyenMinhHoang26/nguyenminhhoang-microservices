package com.example.menu_service.dto;

import com.example.menu_service.entity.Category;

public record CategoryResponse(Long id, String name, String description) {
    public static CategoryResponse fromEntity(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getDescription());
    }
}