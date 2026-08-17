package com.jewel.service;

import com.jewel.dto.OrderDTO;
import com.jewel.dto.OrderRequestDTO;
import com.jewel.dto.TrackingDTO;
import com.jewel.entity.*;
import com.jewel.entity.enums.CartStatus;
import com.jewel.entity.enums.OrderStatus;
import com.jewel.entity.enums.PaymentStatus;
import com.jewel.entity.enums.TrackingStatus;
import com.jewel.exception.BusinessRuleException;
import com.jewel.exception.ResourceNotFoundException;
import com.jewel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Handles checkout (order creation), payment callbacks, and shipment/tracking per FRD Use Cases 2 & 3. */
@Service
@RequiredArgsConstructor
public class OrderService {

    private final CartService cartService;
    private final AddressRepository addressRepository;
    private final LogisticsService logisticsService;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;

    @Value("${app.order.pan-mandatory-threshold}")
    private BigDecimal panMandatoryThreshold;

    @Transactional
    public OrderDTO checkout(UUID customerId, OrderRequestDTO request) {
        Cart cart = cartService.getEntity(request.cartId());
        cartService.assertPriceLockValid(cart);

        Address address = addressRepository.findById(request.addressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found: " + request.addressId()));

        var serviceability = logisticsService.checkServiceability(address.getPincode());
        if (!serviceability.serviceable()) {
            throw new BusinessRuleException("Delivery unavailable for this pincode. Please try another location.");
        }

        BigDecimal subtotal = cart.getItems().stream()
                .map(i -> i.getLockedUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (subtotal.compareTo(panMandatoryThreshold) > 0 && (request.panNumber() == null || request.panNumber().isBlank())) {
            throw new BusinessRuleException("PAN Card is mandatory for orders above \u20B92,00,000. Please enter a valid PAN.");
        }

        Customer customerRef = new Customer();
        customerRef.setId(customerId);

        Order order = Order.builder()
                .orderNumber("ORD-" + System.currentTimeMillis())
                .customer(customerRef)
                .address(address)
                .status(OrderStatus.PAYMENT_PENDING)
                .subtotalAmount(subtotal)
                .gstAmount(BigDecimal.ZERO) // GST already embedded per-item in locked price; itemized below
                .totalAmount(subtotal)
                .panNumber(request.panNumber())
                .build();
        Order savedOrder = orderRepository.save(order);

        List<OrderItem> orderItems = cart.getItems().stream()
                .map(ci -> OrderItem.builder()
                        .order(savedOrder)
                        .product(ci.getProduct())
                        .quantity(ci.getQuantity())
                        .unitPrice(ci.getLockedUnitPrice())
                        .makingCharge(BigDecimal.ZERO)
                        .gstAmount(BigDecimal.ZERO)
                        .build())
                .toList();
        orderItemRepository.saveAll(orderItems);

        cart.setStatus(CartStatus.CONVERTED);

        Payment payment = Payment.builder()
                .order(savedOrder)
                .paymentMode(request.paymentMode())
                .status(PaymentStatus.INITIATED)
                .build();
        paymentRepository.save(payment);

        return toDto(savedOrder);
    }

    @Transactional
    public OrderDTO handlePaymentCallback(UUID orderId, String gatewayTransactionId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        Payment payment = paymentRepository.findFirstByOrderIdOrderByPaidAtDesc(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order: " + orderId));

        if ("SUCCESS".equalsIgnoreCase(status)) {
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setGatewayTransactionId(gatewayTransactionId);
            payment.setPaidAt(Instant.now());
            paymentRepository.save(payment);

            order.setStatus(OrderStatus.PAID);
            orderRepository.save(order);

            Shipment shipment = Shipment.builder()
                    .order(order)
                    .courierPartner("Default Logistics Partner")
                    .waybillNumber("WB-" + System.currentTimeMillis())
                    .trackingStatus(TrackingStatus.ORDERED)
                    .build();
            shipmentRepository.save(shipment);
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
        }

        return toDto(order);
    }

    public TrackingDTO getTracking(UUID orderId) {
        Shipment shipment = shipmentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found for order: " + orderId));
        return new TrackingDTO(
                shipment.getWaybillNumber(),
                shipment.getCourierPartner(),
                shipment.getTrackingStatus().name(),
                shipment.getEstimatedDeliveryDate(),
                List.of("ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED")
        );
    }

    public Page<OrderDTO> getOrderHistory(UUID customerId, OrderStatus status, Pageable pageable) {
        return orderRepository.searchByCustomer(customerId, status, pageable).map(this::toDto);
    }

    private OrderDTO toDto(Order order) {
        return new OrderDTO(order.getId(), order.getOrderNumber(), order.getStatus().name(),
                order.getSubtotalAmount(), order.getGstAmount(), order.getTotalAmount(), order.getTransactionDate());
    }
}
