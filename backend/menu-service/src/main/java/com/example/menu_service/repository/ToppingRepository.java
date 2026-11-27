// 4. ToppingRepository.java
package com.example.menu_service.repository;

import com.example.menu_service.entity.Topping;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ToppingRepository extends JpaRepository<Topping, Long> {
}