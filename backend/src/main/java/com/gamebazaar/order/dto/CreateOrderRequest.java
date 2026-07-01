package com.gamebazaar.order.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CreateOrderRequest(
        @NotNull Long listingId,
        @Min(1) int quantity
) {}
