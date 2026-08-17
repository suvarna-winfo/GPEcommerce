package com.jewel.repository;

import com.jewel.entity.GoldRate;
import com.jewel.entity.enums.Karatage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface GoldRateRepository extends JpaRepository<GoldRate, UUID> {
    Optional<GoldRate> findFirstByKaratageOrderByEffectiveAtDesc(Karatage karatage);
}
