// SizeResponse.java
package com.example.menu_service.dto;

import com.example.menu_service.entity.Size;
import java.math.BigDecimal;

public record SizeResponse(Long id, String name, BigDecimal extraPrice) {
    public static SizeResponse fromEntity(Size s) {
        return new SizeResponse(s.getId(), s.getName(), s.getExtraPrice());
    }
}