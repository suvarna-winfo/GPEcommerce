package com.jewel.repository;

import com.jewel.entity.Order;
import com.jewel.entity.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {

    @Query("""
        SELECT o FROM Order o
        WHERE o.customer.id = :customerId
          AND (:status IS NULL OR o.status = :status)
        ORDER BY o.transactionDate DESC
        """)
    Page<Order> searchByCustomer(UUID customerId, OrderStatus status, Pageable pageable);
}
