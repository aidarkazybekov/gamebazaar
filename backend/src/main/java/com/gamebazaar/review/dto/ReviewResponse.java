package com.gamebazaar.review.dto;

import com.gamebazaar.review.Review;
import com.gamebazaar.user.dto.UserResponse;

import java.time.Instant;

public record ReviewResponse(
        Long id,
        Long orderId,
        UserResponse reviewer,
        Long sellerId,
        int rating,
        String comment,
        Instant createdAt
) {
    public static ReviewResponse from(Review r) {
        return new ReviewResponse(
                r.getId(),
                r.getOrder().getId(),
                UserResponse.from(r.getReviewer()),
                r.getSeller().getId(),
                r.getRating(),
                r.getComment(),
                r.getCreatedAt());
    }
}
