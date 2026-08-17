package com.jewel.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record AddToCartRequestDTO(
        @NotNull UUID productId,
        @NotNull @Min(1) @Max(5) Integer quantity
) {
}
