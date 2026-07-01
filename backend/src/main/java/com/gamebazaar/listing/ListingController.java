package com.gamebazaar.listing;

import com.gamebazaar.common.NotFoundException;
import com.gamebazaar.listing.dto.CreateListingRequest;
import com.gamebazaar.listing.dto.ListingResponse;
import com.gamebazaar.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/listings")
@RequiredArgsConstructor
public class ListingController {

    private final ListingRepository listings;

    @GetMapping
    public List<ListingResponse> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String game,
            @RequestParam(required = false) ListingCategory category) {
        return listings.search(q, game, category).stream()
                .map(ListingResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public ListingResponse get(@PathVariable Long id) {
        return listings.findById(id)
                .map(ListingResponse::from)
                .orElseThrow(() -> new NotFoundException("Listing not found: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ListingResponse create(@Valid @RequestBody CreateListingRequest req,
                                  @AuthenticationPrincipal User seller) {
        Listing listing = Listing.builder()
                .title(req.title())
                .description(req.description())
                .game(req.game())
                .category(req.category())
                .price(req.price())
                .currency(req.currency().toUpperCase())
                .stock(req.stock())
                .seller(seller)
                .build();
        return ListingResponse.from(listings.save(listing));
    }
}
