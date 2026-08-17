package com.jewel.dto;

import com.jewel.entity.enums.Karatage;
import com.jewel.entity.enums.MetalType;

import java.math.BigDecimal;
import java.util.UUID;

public record ProductDTO(
        UUID id,
        String sku,
        String name,
        String category,
        MetalType metalType,
        Karatage karatage,
        BigDecimal grossWeight,
        BigDecimal stoneWeight,
        Integer stockQuantity,
        String images
) {
}
