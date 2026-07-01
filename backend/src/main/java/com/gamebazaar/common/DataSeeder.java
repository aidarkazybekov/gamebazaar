package com.gamebazaar.common;

import com.gamebazaar.listing.Listing;
import com.gamebazaar.listing.ListingCategory;
import com.gamebazaar.listing.ListingRepository;
import com.gamebazaar.user.User;
import com.gamebazaar.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository users;
    private final ListingRepository listings;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (users.count() > 0) return;

        // All demo accounts share the password "password".
        String pw = passwordEncoder.encode("password");

        User alice = users.save(User.builder()
                .username("alice").email("alice@demo.gg").displayName("AliceGold")
                .passwordHash(pw).rating(4.9).reviewCount(312).salesCount(1280).build());
        User bob = users.save(User.builder()
                .username("bob").email("bob@demo.gg").displayName("BobShop")
                .passwordHash(pw).rating(4.7).reviewCount(180).salesCount(540).build());
        User carol = users.save(User.builder()
                .username("carol").email("carol@demo.gg").displayName("CarolBoost")
                .passwordHash(pw).rating(5.0).reviewCount(40).salesCount(92).build());
        // a buyer with no listings
        users.save(User.builder()
                .username("dan").email("dan@demo.gg").displayName("DanBuyer")
                .passwordHash(pw).rating(0).reviewCount(0).salesCount(0).build());

        listings.saveAll(List.of(
                Listing.builder().title("100M WoW Gold — Azralon").description("Fast delivery, face-to-face trade.")
                        .game("World of Warcraft").category(ListingCategory.CURRENCY)
                        .price(new BigDecimal("12.50")).currency("USD").stock(50).seller(alice).build(),
                Listing.builder().title("Valorant Account — Immortal, full skins").description("Original email included.")
                        .game("Valorant").category(ListingCategory.ACCOUNT)
                        .price(new BigDecimal("149.00")).currency("USD").stock(1).seller(bob).build(),
                Listing.builder().title("CS2 Knife — Karambit Doppler").description("Tradable, FN.")
                        .game("Counter-Strike 2").category(ListingCategory.ITEM)
                        .price(new BigDecimal("420.00")).currency("USD").stock(3).seller(bob).build(),
                Listing.builder().title("LoL Rank Boost — Gold to Diamond").description("Duo/solo, ~5 days.")
                        .game("League of Legends").category(ListingCategory.BOOSTING)
                        .price(new BigDecimal("65.00")).currency("USD").stock(10).seller(carol).build(),
                Listing.builder().title("Steam Wallet Top-up $50").description("Region: global.")
                        .game("Steam").category(ListingCategory.TOPUP)
                        .price(new BigDecimal("47.99")).currency("USD").stock(100).seller(alice).build(),
                Listing.builder().title("OSRS 50M Gold").description("Old School RuneScape, instant.")
                        .game("RuneScape").category(ListingCategory.CURRENCY)
                        .price(new BigDecimal("18.00")).currency("USD").stock(40).seller(alice).build()
        ));
    }
}
