package com.shopforge.product.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class CategoryResponse {
    private UUID id;
    private String name;
    private String slug;
    private String description;
    private UUID parentId;
    private String imageUrl;
    private Integer sortOrder;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;
}
