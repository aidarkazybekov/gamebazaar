package com.gamebazaar.order;

import com.gamebazaar.auth.JwtService;
import com.gamebazaar.listing.Listing;
import com.gamebazaar.listing.ListingRepository;
import com.gamebazaar.order.dto.CreateOrderRequest;
import com.gamebazaar.user.User;
import com.gamebazaar.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class OrderAccessTests {

    @Autowired MockMvc mvc;
    @Autowired JwtService jwt;
    @Autowired UserRepository users;
    @Autowired ListingRepository listings;
    @Autowired OrderRepository orders;
    @Autowired OrderService service;

    private User seller;
    private User buyer;
    private User outsider;
    private Long orderId;

    @BeforeEach
    void placeOrder() {
        seller = users.findByUsername("alice").orElseThrow();
        buyer = users.findByUsername("dan").orElseThrow();
        outsider = users.findByUsername("carol").orElseThrow();
        Listing listing = listings.findBySellerIdOrderByCreatedAtDesc(seller.getId()).getFirst();
        orderId = service.create(new CreateOrderRequest(listing.getId(), 1), buyer).getId();
    }

    @Test
    void buyerAndSellerSeeTheOrderInTheirList() throws Exception {
        for (User party : new User[]{buyer, seller}) {
            mvc.perform(as(party, get("/api/orders")))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[*].id", hasItem(orderId.intValue())));
        }
    }

    @Test
    void outsiderDoesNotSeeTheOrderInTheirList() throws Exception {
        mvc.perform(as(outsider, get("/api/orders")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem(orderId.intValue()))));
    }

    @Test
    void onlyPartiesCanOpenTheOrder() throws Exception {
        mvc.perform(as(outsider, get("/api/orders/" + orderId))).andExpect(status().isForbidden());
        mvc.perform(as(buyer, get("/api/orders/" + orderId))).andExpect(status().isOk());
        mvc.perform(as(seller, get("/api/orders/" + orderId))).andExpect(status().isOk());
    }

    @ParameterizedTest(name = "{1} cannot move {0} to {2}")
    @CsvSource({
            "PENDING,   seller, PAID_DEMO",
            "PENDING,   seller, CANCELLED",
            "PAID_DEMO, buyer,  DELIVERED",
            "PAID_DEMO, seller, CANCELLED",
            "DELIVERED, seller, COMPLETED",
    })
    void wrongSideCannotChangeStatus(OrderStatus from, String side, OrderStatus to) throws Exception {
        Order order = orders.findById(orderId).orElseThrow();
        order.setStatus(from);
        orders.save(order);

        move(side.equals("buyer") ? buyer : seller, to, 403);
    }

    @Test
    void eachSideCanDoItsOwnSteps() throws Exception {
        move(buyer, OrderStatus.PAID_DEMO, 200);
        move(seller, OrderStatus.DELIVERED, 200);
        move(buyer, OrderStatus.COMPLETED, 200);
    }

    @Test
    void buyerCanCancelBeforeDelivery() throws Exception {
        move(buyer, OrderStatus.CANCELLED, 200);
    }

    @Test
    void h2ConsoleIsNotPublic() throws Exception {
        mvc.perform(get("/h2-console/")).andExpect(status().isUnauthorized());
    }

    private void move(User actor, OrderStatus to, int expected) throws Exception {
        mvc.perform(as(actor, patch("/api/orders/" + orderId + "/status").param("to", to.name())))
                .andExpect(status().is(expected));
    }

    private MockHttpServletRequestBuilder as(User user, MockHttpServletRequestBuilder request) {
        return request.header("Authorization", "Bearer " + jwt.issue(user.getId(), user.getUsername()));
    }
}
