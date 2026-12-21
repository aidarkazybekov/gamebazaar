package com.gamebazaar.order;

import com.gamebazaar.order.dto.CreateOrderRequest;
import com.gamebazaar.order.dto.OrderResponse;
import com.gamebazaar.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService service;

    @GetMapping
    public List<OrderResponse> mine(@AuthenticationPrincipal User user) {
        return service.forUser(user).stream().map(OrderResponse::from).toList();
    }

    @GetMapping("/{id}")
    public OrderResponse get(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return OrderResponse.from(service.get(id, user));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest req,
                                @AuthenticationPrincipal User buyer) {
        return OrderResponse.from(service.create(req, buyer));
    }

    /** Advance the demo order through its lifecycle (pay / deliver / complete / cancel). */
    @PatchMapping("/{id}/status")
    public OrderResponse advance(@PathVariable Long id, @RequestParam OrderStatus to,
                                 @AuthenticationPrincipal User actor) {
        return OrderResponse.from(service.advance(id, to, actor));
    }
}
