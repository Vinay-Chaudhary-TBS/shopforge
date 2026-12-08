package com.shopforge.product.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.UUID;

@Data
public class CategoryRequest {
    @NotBlank
    @Size(max = 150)
    private String name;

    @Size(max = 180)
    private String slug;

    private String description;
    private UUID parentId;

    @Size(max = 512)
    private String imageUrl;

    private Integer sortOrder;
    private Boolean active;
}
