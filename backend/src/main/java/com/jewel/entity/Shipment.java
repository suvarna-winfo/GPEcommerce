package com.jewel.entity;

import com.jewel.entity.enums.TrackingStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "shipments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shipment {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(name = "courier_partner", nullable = false, length = 100)
    private String courierPartner;

    @Column(name = "waybill_number", nullable = false, unique = true, length = 60)
    private String waybillNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "tracking_status", nullable = false, columnDefinition = "tracking_status_enum")
    private TrackingStatus trackingStatus;

    @Column(name = "estimated_delivery_date")
    private LocalDate estimatedDeliveryDate;
}
