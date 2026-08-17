package com.jewel.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CartDTO(
        UUID id,
        String status,
        Instant priceLockExpiresAt,
        List<CartItemDTO> items,
        BigDecimal subtotal
) {
    public record CartItemDTO(UUID productId, String productName, Integer quantity, BigDecimal lockedUnitPrice) {
    }
}
