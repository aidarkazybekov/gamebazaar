package com.gamebazaar.order;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByBuyerIdOrListingSellerIdOrderByCreatedAtDesc(Long buyerId, Long sellerId);
}
