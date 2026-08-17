package com.jewel.service;

import com.jewel.dto.PriceBreakdownDTO;
import com.jewel.dto.ProductDTO;
import com.jewel.dto.ProductDetailsDTO;
import com.jewel.entity.Product;
import com.jewel.entity.enums.Karatage;
import com.jewel.entity.enums.MetalType;
import com.jewel.exception.ResourceNotFoundException;
import com.jewel.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final PricingService pricingService;

    public Page<ProductDTO> search(String category, MetalType metalType, Karatage karatage, Pageable pageable) {
        return productRepository.search(category, metalType, karatage, pageable).map(this::toDto);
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
