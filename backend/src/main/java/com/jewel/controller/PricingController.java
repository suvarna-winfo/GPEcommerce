package com.jewel.controller;

import com.jewel.dto.GoldRateDTO;
import com.jewel.service.GoldRateService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pricing")
@RequiredArgsConstructor
public class PricingController {

    private final GoldRateService goldRateService;

    @GetMapping("/gold-rate")
    public List<GoldRateDTO> getLiveGoldRates() {
        return goldRateService.getLatestRates();
    }
}
