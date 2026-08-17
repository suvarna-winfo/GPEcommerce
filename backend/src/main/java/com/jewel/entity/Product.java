package com.jewel.entity;

import com.jewel.entity.enums.Karatage;
import com.jewel.entity.enums.MakingChargeType;
import com.jewel.entity.enums.MetalType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, unique = true, length = 60)
    private String sku;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 100)
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(name = "metal_type", nullable = false, columnDefinition = "metal_type_enum")
    private MetalType metalType;

    @Column(nullable = false, columnDefinition = "karatage_enum")
    private Karatage karatage;

    @Column(name = "gross_weight", nullable = false, precision = 10, scale = 3)
    private BigDecimal grossWeight;

    @Column(name = "stone_weight", nullable = false, precision = 10, scale = 3)
    private BigDecimal stoneWeight;

    @Enumerated(EnumType.STRING)
    @Column(name = "making_charge_type", nullable = false, columnDefinition = "making_charge_type_enum")
    private MakingChargeType makingChargeType;

    @Column(name = "making_charge_value", nullable = false, precision = 12, scale = 2)
    private BigDecimal makingChargeValue;

    @Column(name = "stone_charge", nullable = false, precision = 12, scale = 2)
    private BigDecimal stoneCharge;

    @Column(name = "stock_quantity", nullable = false)
    private Integer stockQuantity;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String images;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}
