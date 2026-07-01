package com.gamebazaar.auth;

import com.gamebazaar.auth.dto.AuthResponse;
import com.gamebazaar.auth.dto.LoginRequest;
import com.gamebazaar.auth.dto.RegisterRequest;
import com.gamebazaar.common.BadRequestException;
import com.gamebazaar.common.ConflictException;
import com.gamebazaar.user.User;
import com.gamebazaar.user.UserRepository;
import com.gamebazaar.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (users.findByUsername(req.username()).isPresent()) {
            throw new ConflictException("Username already taken: " + req.username());
        }
        User user = users.save(User.builder()
                .username(req.username())
                .email(req.email())
                .displayName(req.displayName())
                .passwordHash(passwordEncoder.encode(req.password()))
                .rating(0)
                .salesCount(0)
                .build());
        return toAuth(user);
    }

    public AuthResponse login(LoginRequest req) {
        User user = users.findByUsername(req.username())
                .orElseThrow(() -> new BadRequestException("Invalid username or password"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new BadRequestException("Invalid username or password");
        }
        return toAuth(user);
    }

    private AuthResponse toAuth(User user) {
        String token = jwtService.issue(user.getId(), user.getUsername());
        return new AuthResponse(token, UserResponse.from(user));
    }
}
