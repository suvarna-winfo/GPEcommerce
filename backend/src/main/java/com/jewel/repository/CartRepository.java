package com.jewel.repository;

import com.jewel.entity.Cart;
import com.jewel.entity.enums.CartStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

// public interface CartRepository extends JpaRepository<Cart, UUID> {
//     Optional<Cart> findFirstByCustomerIdAndStatusOrderByCreatedAtDesc(UUID customerId, CartStatus status);
// }

public interface CartRepository extends JpaRepository<Cart, UUID> {

    Optional<Cart> findFirstByCustomerIdAndStatusOrderByCreatedAtDesc(
            UUID customerId,
            CartStatus status
    );

    @Query("""
        SELECT DISTINCT c
        FROM Cart c
        LEFT JOIN FETCH c.items i
        LEFT JOIN FETCH i.product
        WHERE c.id = :cartId
    """)
    Optional<Cart> findCartWithItems(@Param("cartId") UUID cartId);
}