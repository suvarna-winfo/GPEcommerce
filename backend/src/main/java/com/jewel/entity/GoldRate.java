package com.jewel.entity;

import com.jewel.entity.enums.GoldRateSource;
import com.jewel.entity.enums.Karatage;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "gold_rates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoldRate {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, columnDefinition = "karatage_enum")
    private Karatage karatage;

    @Column(name = "rate_per_gram", nullable = false, precision = 12, scale = 2)
    private BigDecimal ratePerGram;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "gold_rate_source_enum")
    private GoldRateSource source;

    @Column(name = "effective_at", nullable = false)
    private Instant effectiveAt;

    @PrePersist
    void prePersist() {
        if (effectiveAt == null) {
            effectiveAt = Instant.now();
        }
    }
}
