package com.shopforge.auth.event;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class UserEvent {

    private String eventType; // UserCreated, UserUpdated, UserDeleted
    private UUID userId;
    private String email;
    private String firstName;
    private String lastName;
    private Instant occurredAt;
    private String correlationId;
}
