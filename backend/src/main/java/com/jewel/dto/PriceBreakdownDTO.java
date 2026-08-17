package com.jewel.dto;

import java.math.BigDecimal;

/** Computed price breakdown per FRD FR-02: (Gross - Stone) x Rate + Making + Stone Charge + GST. */
public record PriceBreakdownDTO(
        BigDecimal metalCost,
        BigDecimal makingCharge,
        BigDecimal stoneCharge,
        BigDecimal gstAmount,
        BigDecimal finalPrice
) {
}
