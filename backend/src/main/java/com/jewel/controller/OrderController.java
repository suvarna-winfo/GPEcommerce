package com.jewel.controller;

import com.jewel.dto.OrderDTO;
import com.jewel.dto.OrderRequestDTO;
import com.jewel.dto.PaymentCallbackRequestDTO;
import com.jewel.dto.TrackingDTO;
import com.jewel.entity.enums.OrderStatus;
import com.jewel.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDTO checkout(@AuthenticationPrincipal String customerId, @Valid @RequestBody OrderRequestDTO request) {
        return orderService.checkout(UUID.fromString(customerId), request);
    }

    @PostMapping("/{id}/payment-callback")
    public OrderDTO paymentCallback(@PathVariable UUID id, @Valid @RequestBody PaymentCallbackRequestDTO request) {
        return orderService.handlePaymentCallback(id, request.gatewayTransactionId(), request.status());
    }

    @GetMapping("/{id}/tracking")
    public TrackingDTO getTracking(@PathVariable UUID id) {
        return orderService.getTracking(id);
    }

    @GetMapping("/search")
    public Page<OrderDTO> search(
            @AuthenticationPrincipal String customerId,
            @RequestParam(required = false) OrderStatus status,
            Pageable pageable
    ) {
        return orderService.getOrderHistory(UUID.fromString(customerId), status, pageable);
    }
}
