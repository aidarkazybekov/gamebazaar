package com.gamebazaar.listing.dto;

import com.gamebazaar.listing.Listing;
import com.gamebazaar.listing.ListingCategory;
import com.gamebazaar.user.dto.UserResponse;

import java.math.BigDecimal;
import java.time.Instant;

public record ListingResponse(
        Long id,
        String title,
        String description,
        String game,
        ListingCategory category,
        BigDecimal price,
        String currency,
        int stock,
        UserResponse seller,
        Instant createdAt
) {
    public static ListingResponse from(Listing l) {
        return new ListingResponse(
                l.getId(), l.getTitle(), l.getDescription(), l.getGame(),
                l.getCategory(), l.getPrice(), l.getCurrency(), l.getStock(),
                UserResponse.from(l.getSeller()), l.getCreatedAt());
    }
}
