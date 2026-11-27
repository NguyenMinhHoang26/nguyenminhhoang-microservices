// 3. SizeRepository.java
package com.example.menu_service.repository;

import com.example.menu_service.entity.Size;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SizeRepository extends JpaRepository<Size, Long> {
}