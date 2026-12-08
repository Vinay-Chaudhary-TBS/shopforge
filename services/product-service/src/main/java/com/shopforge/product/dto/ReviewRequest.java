package com.shopforge.product.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.util.UUID;

@Data
public class ReviewRequest {
    @NotNull
    private UUID userId;

    @NotNull
    @Min(1)
    @Max(5)
    private Short rating;

    @Size(max = 200)
    private String title;

    private String body;
}
