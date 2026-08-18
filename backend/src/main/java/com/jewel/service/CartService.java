package com.jewel.service;

import com.jewel.dto.AddToCartRequestDTO;
import com.jewel.dto.CartDTO;
import com.jewel.entity.Cart;
import com.jewel.entity.CartItem;
import com.jewel.entity.Product;
import com.jewel.entity.enums.CartStatus;
import com.jewel.exception.BusinessRuleException;
import com.jewel.exception.ResourceNotFoundException;
import com.jewel.repository.CartItemRepository;
import com.jewel.repository.CartRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

/** Manages cart contents and enforces the price-lock window per FRD FR-03. */
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductService productService;
    private final PricingService pricingService;

    @Value("${app.cart.price-lock-minutes}")
    private long priceLockMinutes;

    @Transactional
    public CartDTO addItem(UUID customerId, AddToCartRequestDTO request) {
        Product product = productService.getEntity(request.productId());
        if (product.getStockQuantity() <= 0) {
            throw new BusinessRuleException("Item is out of stock");
        }

        Cart cart = cartRepository.findFirstByCustomerIdAndStatusOrderByCreatedAtDesc(customerId, CartStatus.ACTIVE)
                .filter(this::isLockStillValid)
                .orElseGet(() -> createNewCart(customerId));

        BigDecimal lockedPrice = pricingService.calculate(product).finalPrice();

        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId())
                .map(existing -> {
                    existing.setQuantity(Math.min(existing.getQuantity() + request.quantity(), 5));
                    existing.setLockedUnitPrice(lockedPrice);
                    return existing;
                })
                .orElseGet(() -> CartItem.builder()
                        .cart(cart)
                        .product(product)
                        .quantity(request.quantity())
                        .lockedUnitPrice(lockedPrice)
                        .build());

        cartItemRepository.save(item);

        cart.setStatus(CartStatus.LOCKED);
        cart.setPriceLockExpiresAt(Instant.now().plus(priceLockMinutes, ChronoUnit.MINUTES));
        Cart saved = cartRepository.save(cart);
         Cart savedCart = cartRepository
            .findCartWithItems(cart.getId())
            .orElseThrow(() ->
                    new ResourceNotFoundException("Cart not found"));
            System.out.println("++++++++++++ cart service ++++++++++++");
            System.out.println("Cart ID: " + savedCart.getId());
            System.out.println("User ID: " + savedCart.getUser().getId());
            System.out.println("Items: " + savedCart.getItems());
            System.out.println("Item count: " + savedCart.getItems().size());      
            return toDto(saved);
                }

    public CartDTO getActiveCart(UUID customerId) {
        Cart cart = cartRepository.findFirstByCustomerIdAndStatusOrderByCreatedAtDesc(customerId, CartStatus.LOCKED)
                .or(() -> cartRepository.findFirstByCustomerIdAndStatusOrderByCreatedAtDesc(customerId, CartStatus.ACTIVE))
                .orElseThrow(() -> new ResourceNotFoundException("No active cart found"));
        expireIfNeeded(cart);
        return toDto(cart);
    }

    public Cart getEntity(UUID cartId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found: " + cartId));
        expireIfNeeded(cart);
        return cart;
    }

    /** Throws if the price lock has expired, since checkout must honor only a currently-valid lock. */
    public void assertPriceLockValid(Cart cart) {
        if (cart.getPriceLockExpiresAt() == null || cart.getPriceLockExpiresAt().isBefore(Instant.now())) {
            throw new BusinessRuleException("Prices updated due to market fluctuations. Please review your cart.");
        }
    }

    private boolean isLockStillValid(Cart cart) {
        return cart.getPriceLockExpiresAt() == null || cart.getPriceLockExpiresAt().isAfter(Instant.now());
    }

    private void expireIfNeeded(Cart cart) {
        if (cart.getStatus() == CartStatus.LOCKED && !isLockStillValid(cart)) {
            cart.setStatus(CartStatus.EXPIRED);
            cartRepository.save(cart);
        }
    }

    private Cart createNewCart(UUID customerId) {
        com.jewel.entity.Customer customerRef = new com.jewel.entity.Customer();
        customerRef.setId(customerId);
        Cart cart = Cart.builder()
                .customer(customerRef)
                .status(CartStatus.ACTIVE)
                .build();
        return cartRepository.save(cart);
    }
    
    @Transactional(readOnly = true)
    private CartDTO toDto(Cart cart) {
        System.out.println("Converting cart to DTO: " + cart);
        List<CartDTO.CartItemDTO> items = cart.getItems().stream()
                .map(i -> new CartDTO.CartItemDTO(i.getProduct().getId(), i.getProduct().getName(), i.getQuantity(), i.getLockedUnitPrice()))
                .toList();
        BigDecimal subtotal = items.stream()
                .map(i -> i.lockedUnitPrice().multiply(BigDecimal.valueOf(i.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new CartDTO(cart.getId(), cart.getStatus().name(), cart.getPriceLockExpiresAt(), items, subtotal);
    }
}
