package com.jewel.dto;

import java.time.LocalDate;
import java.util.List;

public record TrackingDTO(
        String waybillNumber,
        String courierPartner,
        String currentStatus,
        LocalDate estimatedDeliveryDate,
        List<String> statusSequence
) {
}
