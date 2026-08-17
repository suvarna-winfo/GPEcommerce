package com.jewel.dto;

public record AuthResponseDTO(String accessToken, String tokenType, UUIDHolder customerId) {
    public record UUIDHolder(String value) {
    }
}
