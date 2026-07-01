package com.gamebazaar.review;

import com.gamebazaar.review.dto.CreateReviewRequest;
import com.gamebazaar.review.dto.ReviewResponse;
import com.gamebazaar.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse create(@Valid @RequestBody CreateReviewRequest req,
                                 @AuthenticationPrincipal User reviewer) {
        return ReviewResponse.from(service.create(req, reviewer));
    }

    /** Reviews authored by the current user — lets the UI know which orders are already reviewed. */
    @GetMapping("/mine")
    public List<ReviewResponse> mine(@AuthenticationPrincipal User reviewer) {
        return service.byReviewer(reviewer.getId()).stream().map(ReviewResponse::from).toList();
    }
}
