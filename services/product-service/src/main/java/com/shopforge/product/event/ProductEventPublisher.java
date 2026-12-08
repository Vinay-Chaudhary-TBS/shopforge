package com.shopforge.product.event;

import com.shopforge.product.entity.Product;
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
public class ProductEventPublisher {

    private final KafkaTemplate<String, ProductEvent> kafkaTemplate;

    @Value("${spring.kafka.topics.product-events:product-events}")
    private String topic;

    public void publishCreated(Product product) {
        publish(ProductEventType.PRODUCT_CREATED, product, null, null);
    }

    public void publishUpdated(Product product) {
        publish(ProductEventType.PRODUCT_UPDATED, product, null, null);
    }

    public void publishDeleted(Product product) {
        publish(ProductEventType.PRODUCT_DELETED, product, null, null);
    }

    public void publishStockChanged(Product product, Integer previousQty, String reason) {
        publish(ProductEventType.STOCK_CHANGED, product, previousQty, reason);
    }

    private void publish(ProductEventType type, Product product, Integer previousQty, String reason) {
        ProductEvent event = ProductEvent.builder()
                .eventId(UUID.randomUUID().toString())
                .type(type)
                .occurredAt(Instant.now())
                .productId(product.getId())
                .sku(product.getSku())
                .name(product.getName())
                .slug(product.getSlug())
                .categoryId(product.getCategoryId())
                .basePrice(product.getBasePrice())
                .currency(product.getCurrency())
                .status(product.getStatus())
                .stockQuantity(product.getStockQuantity())
                .previousStockQuantity(previousQty)
                .reason(reason)
                .build();

        try {
            kafkaTemplate.send(topic, product.getId().toString(), event);
            log.debug("Published {} for product {}", type, product.getId());
        } catch (Exception e) {
            log.error("Failed to publish {} for product {}: {}", type, product.getId(), e.getMessage());
        }
    }
}
