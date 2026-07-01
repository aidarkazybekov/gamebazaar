package com.gamebazaar.listing.dto;

import com.gamebazaar.listing.ListingCategory;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CreateListingRequest(
        @NotBlank @Size(max = 140) String title,
        @Size(max = 2000) String description,
        @NotBlank String game,
        @NotNull ListingCategory category,
        @NotNull @DecimalMin("0.01") BigDecimal price,
        @NotBlank @Size(min = 3, max = 3) String currency,
        @Min(1) int stock
) {}
