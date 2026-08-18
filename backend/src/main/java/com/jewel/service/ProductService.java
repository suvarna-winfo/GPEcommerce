package com.jewel.service;

import com.jewel.dto.PriceBreakdownDTO;
import com.jewel.dto.ProductDTO;
import com.jewel.dto.ProductDetailsDTO;
import com.jewel.entity.Product;
import com.jewel.entity.enums.Karatage;
import com.jewel.entity.enums.MetalType;
import com.jewel.exception.ResourceNotFoundException;
import com.jewel.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final PricingService pricingService;

    public Page<ProductDTO> search(String category, MetalType metalType, Karatage karatage, Pageable pageable) {
        // Build predicates only for provided filters so null params are never bound
        // (avoids Postgres "could not determine data type of parameter" under stringtype=unspecified).
        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(root.get("category"), category));
            }
            if (metalType != null) {
                predicates.add(cb.equal(root.get("metalType"), metalType));
            }
            if (karatage != null) {
                predicates.add(cb.equal(root.get("karatage"), karatage));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return productRepository.findAll(spec, pageable).map(this::toDto);
    }

    public ProductDetailsDTO getDetails(UUID productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));
        PriceBreakdownDTO breakdown = pricingService.calculate(product);
        return new ProductDetailsDTO(toDto(product), breakdown);
    }

    public Product getEntity(UUID productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));
    }

    private ProductDTO toDto(Product p) {
        return new ProductDTO(p.getId(), p.getSku(), p.getName(), p.getCategory(), p.getMetalType(),
                p.getKaratage(), p.getGrossWeight(), p.getStoneWeight(), p.getStockQuantity(), p.getImages());
    }
}
