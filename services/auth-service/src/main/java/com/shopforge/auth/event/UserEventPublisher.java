package com.shopforge.auth.event;

import com.shopforge.auth.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserEventPublisher {

    private final KafkaTemplate<String, UserEvent> kafkaTemplate;

    @Value("${spring.application.name}")
    private String applicationName;

    private static final String TOPIC = "user-events";

    public void publishUserCreated(User user) {
        publish("UserCreated", user);
    }

    public void publishUserUpdated(User user) {
        publish("UserUpdated", user);
    }

    public void publishUserDeleted(User user) {
        publish("UserDeleted", user);
    }

    private void publish(String eventType, User user) {
        UserEvent event = UserEvent.builder()
                .eventType(eventType)
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .occurredAt(Instant.now())
                .correlationId(UUID.randomUUID().toString())
                .build();

        try {
            kafkaTemplate.send(TOPIC, user.getId().toString(), event);
            log.info("Published {} event for userId={}", eventType, user.getId());
        } catch (Exception e) {
            log.error("Failed to publish {} event for userId={}: {}", eventType, user.getId(), e.getMessage());
            // In production consider outbox pattern
        }
    }
}
