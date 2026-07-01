package com.gamebazaar.user;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String displayName;

    /** BCrypt hash — never the plaintext password. */
    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private double rating; // 0.0 - 5.0 (running average over reviews)

    @Column(nullable = false)
    private int reviewCount;

    @Column(nullable = false)
    private int salesCount;

    @Column(nullable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }
}
