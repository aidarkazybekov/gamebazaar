package com.gamebazaar.order.dto;

import com.gamebazaar.listing.dto.ListingResponse;
import com.gamebazaar.order.Order;
import com.gamebazaar.order.OrderStatus;
import com.gamebazaar.user.dto.UserResponse;

import java.math.BigDecimal;
import java.time.Instant;

public record OrderResponse(
        Long id,
        ListingResponse listing,
        UserResponse buyer,
        int quantity,
        BigDecimal totalPrice,
        String currency,
        OrderStatus status,
        Instant createdAt
) {
    public static OrderResponse from(Order o) {
        return new OrderResponse(
                o.getId(), ListingResponse.from(o.getListing()),
                UserResponse.from(o.getBuyer()), o.getQuantity(),
                o.getTotalPrice(), o.getCurrency(), o.getStatus(), o.getCreatedAt());
    }
}
