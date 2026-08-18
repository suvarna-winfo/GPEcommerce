package com.jewel.controller;

import com.jewel.dto.AddToCartRequestDTO;
import com.jewel.dto.CartDTO;
import com.jewel.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    public CartDTO addItem(@AuthenticationPrincipal String customerId, @Valid @RequestBody AddToCartRequestDTO request) {
        System.out.println("++++++++++++ cart controller ++++++++++++");
        return cartService.addItem(UUID.fromString(customerId), request);
    }

    @GetMapping
    public CartDTO getActiveCart(@AuthenticationPrincipal String customerId) {
        return cartService.getActiveCart(UUID.fromString(customerId));
    }
}
