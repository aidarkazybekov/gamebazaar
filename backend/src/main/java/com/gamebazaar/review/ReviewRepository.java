package com.gamebazaar.review;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsByOrderId(Long orderId);

    List<Review> findBySellerIdOrderByCreatedAtDesc(Long sellerId);

    List<Review> findByReviewerIdOrderByCreatedAtDesc(Long reviewerId);
}
