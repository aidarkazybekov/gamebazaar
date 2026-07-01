package com.gamebazaar.user.dto;

import com.gamebazaar.user.User;

public record UserResponse(
        Long id,
        String username,
        String displayName,
        double rating,
        int reviewCount,
        int salesCount
) {
    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getUsername(), u.getDisplayName(),
                u.getRating(), u.getReviewCount(), u.getSalesCount());
    }
}
