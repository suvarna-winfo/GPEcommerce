package com.jewel.service;

import com.jewel.dto.ServiceabilityResponseDTO;
import com.jewel.repository.ServiceablePincodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LogisticsService {

    private final ServiceablePincodeRepository serviceablePincodeRepository;

    public ServiceabilityResponseDTO checkServiceability(String pincode) {
        return serviceablePincodeRepository.findByPincode(pincode)
                .map(sp -> new ServiceabilityResponseDTO(sp.isServiceable(), sp.getEstimatedDeliveryDays()))
                .orElse(new ServiceabilityResponseDTO(false, null));
    }
}
