package com.shopforge.product.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI productServiceOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("ShopForge Product Service API")
                        .description("Product catalog, categories, variants and reviews for the ShopForge e-commerce platform")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("ShopForge Team")
                                .email("dev@shopforge.example")));
    }
}
