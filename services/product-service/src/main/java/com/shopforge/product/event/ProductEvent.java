package com.shopforge.product.event;

import com.shopforge.product.entity.ProductStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductEvent {
    private String eventId;
    private ProductEventType type;
    private Instant occurredAt;
    private UUID productId;
    private String sku;
    private String name;
    private String slug;
    private UUID categoryId;
    private BigDecimal basePrice;
    private String currency;
    private ProductStatus status;
    private Integer stockQuantity;
    private Integer previousStockQuantity;
    private String reason;
}
