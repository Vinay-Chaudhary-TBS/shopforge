package com.shopforge.product;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("local")
class ProductServiceApplicationTests {

    @Test
    void contextLoads() {
        // Smoke test – full context requires Postgres/Kafka; run integration tests with Testcontainers
    }
}
