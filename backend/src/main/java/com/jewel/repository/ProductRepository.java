package com.jewel.repository;

import com.jewel.entity.Product;
import com.jewel.entity.enums.Karatage;
import com.jewel.entity.enums.MetalType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {

    @Query("""
        SELECT p FROM Product p
        WHERE (:category IS NULL OR p.category = :category)
          AND (:metalType IS NULL OR p.metalType = :metalType)
          AND (:karatage IS NULL OR p.karatage = :karatage)
        """)
    Page<Product> search(String category, MetalType metalType, Karatage karatage, Pageable pageable);
}
