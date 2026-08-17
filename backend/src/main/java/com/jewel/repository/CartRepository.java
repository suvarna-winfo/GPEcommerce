package com.jewel.repository;

import com.jewel.entity.Cart;
import com.jewel.entity.enums.CartStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CartRepository extends JpaRepository<Cart, UUID> {
    Optional<Cart> findFirstByCustomerIdAndStatusOrderByCreatedAtDesc(UUID customerId, CartStatus status);
}
