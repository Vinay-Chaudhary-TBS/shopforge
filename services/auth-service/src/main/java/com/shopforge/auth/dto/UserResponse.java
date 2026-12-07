package com.shopforge.auth.dto;

import com.shopforge.auth.entity.UserStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class UserResponse {

    private UUID id;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private UserStatus status;
    private boolean emailVerified;
    private Instant createdAt;
    private Instant lastLoginAt;
    private List<String> roles;
    private List<AddressResponse> addresses;
}
