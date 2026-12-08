package com.shopforge.product.dto;

import com.shopforge.product.entity.ProductStatus;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
public class ProductRequest {
    @NotBlank
    @Size(max = 64)
    private String sku;

    @NotBlank
    @Size(max = 255)
    private String name;

    @Size(max = 280)
    private String slug;

    private String description;

    @Size(max = 512)
    private String shortDescription;

    private UUID categoryId;

    @Size(max = 120)
    private String brand;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal basePrice;

    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal compareAtPrice;

    @Size(min = 3, max = 3)
    private String currency;

    private ProductStatus status;

    @Min(0)
    private Integer stockQuantity;

    private Boolean trackInventory;

    @Min(0)
    private Integer weightGrams;

    @Size(max = 512)
    private String imageUrl;

    private Map<String, Object> attributes;
    private List<String> tags;
    private List<VariantRequest> variants;
    private List<ImageRequest> images;

    @Data
    public static class VariantRequest {
        @NotBlank
        @Size(max = 64)
        private String sku;

        @NotBlank
        @Size(max = 150)
        private String name;

        private Map<String, String> optionValues;

        @NotNull
        @DecimalMin("0.0")
        private BigDecimal price;

        private BigDecimal compareAtPrice;

        @Min(0)
        private Integer stockQuantity;

        private String imageUrl;
        private Boolean active;
    }

    @Data
    public static class ImageRequest {
        @NotBlank
        private String url;
        private String altText;
        private Integer sortOrder;
        private Boolean primary;
    }
}
