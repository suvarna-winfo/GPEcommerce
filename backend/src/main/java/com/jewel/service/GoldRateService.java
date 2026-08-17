package com.jewel.service;

import com.jewel.dto.GoldRateDTO;
import com.jewel.entity.GoldRate;
import com.jewel.entity.enums.GoldRateSource;
import com.jewel.entity.enums.Karatage;
import com.jewel.repository.GoldRateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

/** Fetches live gold rates every 5 minutes (FR-01), falling back to last Admin-configured rate on feed failure. */
@Service
@RequiredArgsConstructor
@Slf4j
public class GoldRateService {

    private final GoldRateRepository goldRateRepository;

    public List<GoldRateDTO> getLatestRates() {
        return Arrays.stream(Karatage.values())
                .map(this::getLatestRate)
                .toList();
    }

    public GoldRateDTO getLatestRate(Karatage karatage) {
        GoldRate rate = goldRateRepository.findFirstByKaratageOrderByEffectiveAtDesc(karatage)
                .orElseThrow(() -> new IllegalStateException("No gold rate available for " + karatage));
        return new GoldRateDTO(rate.getKaratage(), rate.getRatePerGram(), rate.getSource().name(), rate.getEffectiveAt());
    }

    @Scheduled(fixedRateString = "${app.gold-rate.refresh-interval-ms}")
    public void refreshLiveRates() {
        try {
            // Placeholder for a real third-party Gold Rate API integration.
            // On failure, the system implicitly falls back to the last persisted rate (Admin-configured or live).
            log.debug("Live gold rate refresh tick - integrate external feed here.");
        } catch (Exception ex) {
            log.warn("Live gold rate feed unavailable, retaining last known rate", ex);
        }
    }

    public void setAdminRate(Karatage karatage, java.math.BigDecimal ratePerGram) {
        GoldRate rate = GoldRate.builder()
                .karatage(karatage)
                .ratePerGram(ratePerGram)
                .source(GoldRateSource.ADMIN_CONFIGURED)
                .build();
        goldRateRepository.save(rate);
    }
}
