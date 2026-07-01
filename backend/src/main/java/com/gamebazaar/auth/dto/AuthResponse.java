package com.gamebazaar.auth.dto;

import com.gamebazaar.user.dto.UserResponse;

public record AuthResponse(
        String token,
        UserResponse user
) {}
