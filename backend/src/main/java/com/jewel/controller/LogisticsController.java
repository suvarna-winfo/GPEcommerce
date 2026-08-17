package com.jewel.controller;

import com.jewel.dto.ServiceabilityResponseDTO;
import com.jewel.service.LogisticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/logistics")
@RequiredArgsConstructor
public class LogisticsController {

    private final LogisticsService logisticsService;

    @GetMapping("/serviceability/{pincode}")
    public ServiceabilityResponseDTO checkServiceability(@PathVariable String pincode) {
        return logisticsService.checkServiceability(pincode);
    }
}
