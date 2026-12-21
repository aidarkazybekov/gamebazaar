package com.gamebazaar.auth;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.security.WeakKeyException;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtSecretTests {

    private static final long HOUR = 3_600_000;

    @Test
    void repositoryHoldsNoFallbackSecret() throws IOException {
        Properties config = new Properties();
        config.load(getClass().getResourceAsStream("/application.properties"));

        assertThat(config.getProperty("app.jwt.secret").equals("${JWT_SECRET:}"))
                .as("app.jwt.secret must come only from JWT_SECRET").isTrue();
    }

    @Test
    void withoutSecretEachStartSignsWithItsOwnRandomKey() {
        JwtService first = new JwtService("", HOUR);
        JwtService second = new JwtService("", HOUR);
        String token = first.issue(1L, "alice");

        assertThat(first.parse(token).getSubject()).isEqualTo("alice");
        assertThatThrownBy(() -> second.parse(token)).isInstanceOf(JwtException.class);
    }

    @Test
    void configuredSecretSurvivesRestart() {
        String secret = "a".repeat(32);
        String token = new JwtService(secret, HOUR).issue(1L, "alice");

        assertThat(new JwtService(secret, HOUR).parse(token).getSubject()).isEqualTo("alice");
    }

    @Test
    void shortSecretIsRejected() {
        assertThatThrownBy(() -> new JwtService("short", HOUR)).isInstanceOf(WeakKeyException.class);
    }
}
