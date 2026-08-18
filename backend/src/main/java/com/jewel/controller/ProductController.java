package com.jewel.controller;

import com.jewel.dto.ProductDTO;
import com.jewel.dto.ProductDetailsDTO;
import com.jewel.entity.enums.Karatage;
import com.jewel.entity.enums.MetalType;
import com.jewel.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping("/search")
    public Page<ProductDTO> search(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) MetalType metalType,
            @RequestParam(required = false) Karatage karatage,
            Pageable pageable
    ) {
        System.out.println("++++++++++++ started controllerApplication started ++++++++++++");
        return productService.search(category, metalType, karatage, pageable);
    }

    @GetMapping("/{id}")
    public ProductDetailsDTO getDetails(@PathVariable UUID id) {
        return productService.getDetails(id);
    }
}
