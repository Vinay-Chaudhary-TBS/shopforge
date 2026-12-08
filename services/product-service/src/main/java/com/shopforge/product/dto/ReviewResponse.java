package com.shopforge.product.dto;

import com.shopforge.product.entity.ReviewStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class ReviewResponse {
    private UUID id;
    private UUID productId;
    private UUID userId;
    private Short rating;
    private String title;
    private String body;
    private boolean verifiedPurchase;
    private ReviewStatus status;
    private Instant createdAt;
}
