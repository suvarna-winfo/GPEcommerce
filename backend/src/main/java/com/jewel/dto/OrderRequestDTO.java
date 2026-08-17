package com.jewel.dto;

import com.jewel.entity.enums.PaymentMode;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.util.UUID;

public record OrderRequestDTO(
        @NotNull UUID cartId,
        @NotNull UUID addressId,
        @Pattern(regexp = "^[A-Z]{5}[0-9]{4}[A-Z]{1}$", message = "Invalid PAN format") String panNumber,
        @NotNull PaymentMode paymentMode
) {
}
