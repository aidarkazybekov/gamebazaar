package com.gamebazaar.order;

import com.gamebazaar.common.NotFoundException;
import com.gamebazaar.common.BadRequestException;
import com.gamebazaar.common.ForbiddenException;
import com.gamebazaar.listing.Listing;
import com.gamebazaar.listing.ListingRepository;
import com.gamebazaar.order.dto.CreateOrderRequest;
import com.gamebazaar.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orders;
    private final ListingRepository listings;

    @Transactional
    public Order create(CreateOrderRequest req, User buyer) {
        Listing listing = listings.findById(req.listingId())
                .orElseThrow(() -> new NotFoundException("Listing not found: " + req.listingId()));

        if (listing.getSeller().getId().equals(buyer.getId())) {
            throw new BadRequestException("You cannot buy your own listing");
        }
        if (req.quantity() > listing.getStock()) {
            throw new BadRequestException("Not enough stock: requested "
                    + req.quantity() + ", available " + listing.getStock());
        }

        listing.setStock(listing.getStock() - req.quantity());

        BigDecimal total = listing.getPrice().multiply(BigDecimal.valueOf(req.quantity()));
        Order order = Order.builder()
                .listing(listing)
                .buyer(buyer)
                .quantity(req.quantity())
                .totalPrice(total)
                .currency(listing.getCurrency())
                .status(OrderStatus.PENDING)
                .build();
        return orders.save(order);
    }

    public List<Order> forUser(User user) {
        return orders.findByBuyerIdOrListingSellerIdOrderByCreatedAtDesc(user.getId(), user.getId());
    }

    public Order get(Long id, User user) {
        Order order = orders.findById(id)
                .orElseThrow(() -> new NotFoundException("Order not found: " + id));
        if (!isBuyer(order, user) && !isSeller(order, user)) {
            throw new ForbiddenException("You are not a party to order " + id);
        }
        return order;
    }

    /** Demo state machine. Real payments/escrow would integrate a PSP here. */
    @Transactional
    public Order advance(Long id, OrderStatus target, User actor) {
        Order order = get(id, actor);

        boolean sellerStep = target == OrderStatus.DELIVERED;
        if (sellerStep ? !isSeller(order, actor) : !isBuyer(order, actor)) {
            throw new ForbiddenException("Only the " + (sellerStep ? "seller" : "buyer")
                    + " can move an order to " + target);
        }

        OrderStatus current = order.getStatus();
        boolean ok = switch (target) {
            case PAID_DEMO -> current == OrderStatus.PENDING;
            case DELIVERED -> current == OrderStatus.PAID_DEMO;
            case COMPLETED -> current == OrderStatus.DELIVERED;
            case CANCELLED -> current == OrderStatus.PENDING || current == OrderStatus.PAID_DEMO;
            case PENDING -> false;
        };
        if (!ok) {
            throw new BadRequestException("Cannot move order from " + current + " to " + target);
        }

        if (target == OrderStatus.CANCELLED) {
            // return stock
            Listing l = order.getListing();
            l.setStock(l.getStock() + order.getQuantity());
        }
        if (target == OrderStatus.COMPLETED) {
            // escrow released — bump seller's sales count
            User seller = order.getListing().getSeller();
            seller.setSalesCount(seller.getSalesCount() + order.getQuantity());
        }
        order.setStatus(target);
        return order;
    }

    private static boolean isBuyer(Order order, User user) {
        return order.getBuyer().getId().equals(user.getId());
    }

    private static boolean isSeller(Order order, User user) {
        return order.getListing().getSeller().getId().equals(user.getId());
    }
}
