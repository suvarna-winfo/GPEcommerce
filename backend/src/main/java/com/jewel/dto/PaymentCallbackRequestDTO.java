package com.jewel.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PaymentCallbackRequestDTO(
        @NotBlank String gatewayTransactionId,
        @NotNull String status // SUCCESS | FAILED
) {
}
