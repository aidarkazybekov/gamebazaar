package com.gamebazaar.listing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ListingRepository extends JpaRepository<Listing, Long> {

    @Query("""
        SELECT l FROM Listing l
        WHERE (:q IS NULL OR LOWER(l.title) LIKE LOWER(CONCAT('%', :q, '%'))
                          OR LOWER(l.game)  LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:game IS NULL OR LOWER(l.game) = LOWER(:game))
          AND (:category IS NULL OR l.category = :category)
        ORDER BY l.createdAt DESC
    """)
    List<Listing> search(@Param("q") String q,
                         @Param("game") String game,
                         @Param("category") ListingCategory category);

    List<Listing> findBySellerIdOrderByCreatedAtDesc(Long sellerId);
}
