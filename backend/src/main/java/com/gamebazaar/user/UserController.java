package com.gamebazaar.user;

import com.gamebazaar.common.NotFoundException;
import com.gamebazaar.listing.ListingRepository;
import com.gamebazaar.listing.dto.ListingResponse;
import com.gamebazaar.review.ReviewService;
import com.gamebazaar.review.dto.ReviewResponse;
import com.gamebazaar.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository users;
    private final ListingRepository listings;
    private final ReviewService reviews;

    @GetMapping
    public List<UserResponse> all() {
        return users.findAll().stream().map(UserResponse::from).toList();
    }

    @GetMapping("/{id}")
    public UserResponse get(@PathVariable Long id) {
        return users.findById(id)
                .map(UserResponse::from)
                .orElseThrow(() -> new NotFoundException("User not found: " + id));
    }

    @GetMapping("/{id}/listings")
    public List<ListingResponse> listings(@PathVariable Long id) {
        return listings.findBySellerIdOrderByCreatedAtDesc(id).stream()
                .map(ListingResponse::from)
                .toList();
    }

    @GetMapping("/{id}/reviews")
    public List<ReviewResponse> reviews(@PathVariable Long id) {
        return reviews.forSeller(id).stream()
                .map(ReviewResponse::from)
                .toList();
    }
}
