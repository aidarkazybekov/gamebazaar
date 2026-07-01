package com.gamebazaar.review;

import com.gamebazaar.common.BadRequestException;
import com.gamebazaar.common.ConflictException;
import com.gamebazaar.common.ForbiddenException;
import com.gamebazaar.common.NotFoundException;
import com.gamebazaar.order.Order;
import com.gamebazaar.order.OrderRepository;
import com.gamebazaar.order.OrderStatus;
import com.gamebazaar.review.dto.CreateReviewRequest;
import com.gamebazaar.user.User;
import com.gamebazaar.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviews;
    private final OrderRepository orders;
    private final UserRepository users;

    @Transactional
    public Review create(CreateReviewRequest req, User reviewer) {
        Order order = orders.findById(req.orderId())
                .orElseThrow(() -> new NotFoundException("Order not found: " + req.orderId()));

        if (!order.getBuyer().getId().equals(reviewer.getId())) {
            throw new ForbiddenException("You can only review your own orders");
        }
        if (order.getStatus() != OrderStatus.COMPLETED) {
            throw new BadRequestException("You can review only completed orders");
        }
        if (reviews.existsByOrderId(order.getId())) {
            throw new ConflictException("Order " + order.getId() + " is already reviewed");
        }

        User seller = order.getListing().getSeller();
        Review review = reviews.save(Review.builder()
                .order(order)
                .reviewer(reviewer)
                .seller(seller)
                .rating(req.rating())
                .comment(req.comment())
                .build());

        // Incremental running average over the seller's reviews (incorporates seeded baseline).
        int newCount = seller.getReviewCount() + 1;
        double newRating = (seller.getRating() * seller.getReviewCount() + req.rating()) / newCount;
        seller.setReviewCount(newCount);
        seller.setRating(Math.round(newRating * 10.0) / 10.0);

        return review;
    }

    public List<Review> forSeller(Long sellerId) {
        return reviews.findBySellerIdOrderByCreatedAtDesc(sellerId);
    }

    public List<Review> byReviewer(Long reviewerId) {
        return reviews.findByReviewerIdOrderByCreatedAtDesc(reviewerId);
    }
}
