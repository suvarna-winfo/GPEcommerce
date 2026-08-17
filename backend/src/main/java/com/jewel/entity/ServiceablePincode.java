package com.jewel.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "serviceable_pincodes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceablePincode {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, unique = true, length = 6)
    private String pincode;

    @Column(name = "is_serviceable", nullable = false)
    private boolean serviceable;

    @Column(name = "estimated_delivery_days", nullable = false)
    private Integer estimatedDeliveryDays;
}
