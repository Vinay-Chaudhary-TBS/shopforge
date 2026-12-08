package com.shopforge.product.dto;

import com.shopforge.product.entity.ProductStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
public class ProductUpdateRequest {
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

    @DecimalMin("0.0")
    private BigDecimal basePrice;

    @DecimalMin("0.0")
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
}
