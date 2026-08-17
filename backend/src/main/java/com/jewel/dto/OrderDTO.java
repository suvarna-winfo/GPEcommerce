package com.jewel.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record OrderDTO(
        UUID id,
        String orderNumber,
        String status,
        BigDecimal subtotalAmount,
        BigDecimal gstAmount,
        BigDecimal totalAmount,
        Instant transactionDate
) {
}
