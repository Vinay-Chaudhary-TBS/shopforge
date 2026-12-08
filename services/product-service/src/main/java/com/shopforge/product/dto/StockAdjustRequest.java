package com.shopforge.product.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StockAdjustRequest {
    @NotNull
    private Integer delta; // positive = increase, negative = decrease

    private String reason;
}
