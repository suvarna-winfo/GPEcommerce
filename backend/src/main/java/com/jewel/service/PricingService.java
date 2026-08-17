package com.jewel.service;

import com.jewel.dto.PriceBreakdownDTO;
import com.jewel.entity.Product;
import com.jewel.repository.GoldRateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Central pricing logic per FRD FR-02: Product Price = (Gross - Stone) x Rate + Making + Stone Charge + GST. */
@Service
@RequiredArgsConstructor
public class PricingService {

    private final GoldRateRepository goldRateRepository;

    @Value("${app.pricing.gst-percentage}")
    private BigDecimal gstPercentage;

    public PriceBreakdownDTO calculate(Product product) {
        BigDecimal ratePerGram = goldRateRepository.findFirstByKaratageOrderByEffectiveAtDesc(product.getKaratage())
                .map(rate -> rate.getRatePerGram())
                .orElseThrow(() -> new IllegalStateException("No gold rate configured for karatage " + product.getKaratage()));

        BigDecimal netWeight = product.getGrossWeight().subtract(product.getStoneWeight());
        BigDecimal metalCost = netWeight.multiply(ratePerGram).setScale(2, RoundingMode.HALF_UP);

        BigDecimal makingCharge = switch (product.getMakingChargeType()) {
            case FIXED -> product.getMakingChargeValue();
            case PERCENTAGE -> metalCost.multiply(product.getMakingChargeValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        };

        BigDecimal stoneCharge = product.getStoneCharge();
        BigDecimal preTaxTotal = metalCost.add(makingCharge).add(stoneCharge);
        BigDecimal gstAmount = preTaxTotal.multiply(gstPercentage)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal finalPrice = preTaxTotal.add(gstAmount);

        return new PriceBreakdownDTO(metalCost, makingCharge, stoneCharge, gstAmount, finalPrice);
    }
}
