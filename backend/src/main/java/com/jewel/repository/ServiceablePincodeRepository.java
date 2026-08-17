package com.jewel.repository;

import com.jewel.entity.ServiceablePincode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ServiceablePincodeRepository extends JpaRepository<ServiceablePincode, java.util.UUID> {
    Optional<ServiceablePincode> findByPincode(String pincode);
}
