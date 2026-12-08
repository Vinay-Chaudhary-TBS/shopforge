package com.shopforge.product.dto;

import com.shopforge.product.entity.ProductStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
public class ProductResponse {
    private UUID id;
    private String sku;
    private String name;
    private String slug;
    private String description;
    private String shortDescription;
    private UUID categoryId;
    private String brand;
    private BigDecimal basePrice;
    private BigDecimal compareAtPrice;
    private String currency;
    private ProductStatus status;
    private Integer stockQuantity;
    private boolean trackInventory;
    private Integer weightGrams;
    private String imageUrl;
    private Map<String, Object> attributes;
    private List<String> tags;
    private List<VariantResponse> variants;
    private List<ImageResponse> images;
    private Instant createdAt;
    private Instant updatedAt;
    private Long version;

    @Data
    @Builder
    public static class VariantResponse {
        private UUID id;
        private String sku;
        private String name;
        private Map<String, String> optionValues;
        private BigDecimal price;
        private BigDecimal compareAtPrice;
        private Integer stockQuantity;
        private String imageUrl;
        private boolean active;
    }

    @Data
    @Builder
    public static class ImageResponse {
        private UUID id;
        private String url;
        private String altText;
        private Integer sortOrder;
        private boolean primary;
    }
}
