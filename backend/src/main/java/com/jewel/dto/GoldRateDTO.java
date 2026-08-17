package com.jewel.dto;

import com.jewel.entity.enums.Karatage;

import java.math.BigDecimal;
import java.time.Instant;

public record GoldRateDTO(Karatage karatage, BigDecimal ratePerGram, String source, Instant effectiveAt) {
}
