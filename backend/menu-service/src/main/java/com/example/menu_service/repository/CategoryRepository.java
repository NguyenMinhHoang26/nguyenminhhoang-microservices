// 1. CategoryRepository.java
package com.example.menu_service.repository;

import com.example.menu_service.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
}