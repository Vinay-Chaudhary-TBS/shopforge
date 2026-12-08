# ShopForge Product Service

Catalog foundation for ShopForge: products, categories, variants, images, and reviews.

Implements the **Product Service** domain from the architecture:

- Product CRUD (SKU, slug, pricing, stock, attributes, tags)
- Hierarchical categories
- Product variants (size/color/options)
- Product images
- Reviews (pending → approved flow)
- Domain events published to Kafka (`product-events` topic)
- Flyway-managed PostgreSQL schema
- Resilience4j circuit breaker / retry ready
- OpenAPI / Swagger documentation

**Port:** `8082`

## Tech Stack

| Component   | Technology                    |
|-------------|-------------------------------|
| Runtime     | Java 21                       |
| Framework   | Spring Boot 3.2.x             |
| Persistence | Spring Data JPA + PostgreSQL  |
| Migrations  | Flyway                        |
| Messaging   | Apache Kafka                  |
| Cache       | Redis (optional)              |
| Docs        | springdoc-openapi             |
| Build       | Maven                         |

## Quick Start (Local)

### Prerequisites

- JDK 21+
- Docker & Docker Compose (for infrastructure)
- Maven 3.9+

### 1. Start infrastructure

```bash
# From this directory
docker compose -f docker-compose.yml up -d postgres kafka redis

# Create product_db if using a shared Postgres
docker exec -it shopforge-postgres psql -U shopforge -c "CREATE DATABASE product_db;"
```

Or use the shared project infra and ensure `product_db` exists.

### 2. Run the service

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

### 3. Explore the API

- Swagger UI: http://localhost:8082/swagger-ui.html
- OpenAPI JSON: http://localhost:8082/api-docs
- Health: http://localhost:8082/actuator/health

## Main Endpoints

### Categories

| Method | Path                              | Description            |
|--------|-----------------------------------|------------------------|
| GET    | `/api/v1/categories`              | List active categories |
| GET    | `/api/v1/categories/{id}`         | Get by ID              |
| GET    | `/api/v1/categories/slug/{slug}`  | Get by slug            |
| GET    | `/api/v1/categories/{id}/children`| Child categories       |
| POST   | `/api/v1/categories`              | Create                 |
| PUT    | `/api/v1/categories/{id}`         | Update                 |
| DELETE | `/api/v1/categories/{id}`         | Delete                 |

### Products

| Method | Path                              | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | `/api/v1/products`                | Search / list (paged)    |
| GET    | `/api/v1/products/{id}`           | Get by ID                |
| GET    | `/api/v1/products/slug/{slug}`    | Get by slug              |
| GET    | `/api/v1/products/sku/{sku}`      | Get by SKU               |
| POST   | `/api/v1/products`                | Create (with variants)   |
| PATCH  | `/api/v1/products/{id}`           | Update                   |
| POST   | `/api/v1/products/{id}/stock`     | Adjust stock             |
| DELETE | `/api/v1/products/{id}`           | Delete                   |
| POST   | `/api/v1/products/{id}/reviews`   | Add review               |
| GET    | `/api/v1/products/{id}/reviews`   | List reviews             |

### Query params for product list

- `q` – free-text search (name, sku, description)
- `status` – `DRAFT` | `ACTIVE` | `ARCHIVED`
- `categoryId` – UUID
- `brand` – brand name
- `page`, `size`, `sort` (e.g. `createdAt,desc`)

## Kafka Events (`product-events`)

| Type               | When                          |
|--------------------|-------------------------------|
| `PRODUCT_CREATED`  | Product created               |
| `PRODUCT_UPDATED`  | Product updated               |
| `PRODUCT_DELETED`  | Product deleted               |
| `STOCK_CHANGED`    | Stock adjusted                |

Events are keyed by `productId` for ordered consumption per product.

## Configuration

| Env / property              | Default                |
|-----------------------------|------------------------|
| `server.port`               | `8082`                 |
| `DB_HOST` / `DB_PORT`       | `localhost` / `5432`   |
| `DB_NAME`                   | `product_db`           |
| `DB_USER` / `DB_PASSWORD`   | `shopforge`            |
| `KAFKA_BOOTSTRAP_SERVERS`   | `localhost:9092`       |
| `REDIS_HOST` / `REDIS_PORT` | `localhost` / `6379`   |
| `SPRING_PROFILES_ACTIVE`    | `local`                |

Profiles: `local`, `docker`.

## Example: create product

```bash
curl -s -X POST http://localhost:8082/api/v1/products \
  -H 'Content-Type: application/json' \
  -d '{
    "sku": "TEE-001",
    "name": "Classic Cotton Tee",
    "basePrice": 29.99,
    "status": "ACTIVE",
    "stockQuantity": 100,
    "brand": "ShopForge Basics",
    "tags": ["apparel", "tees"],
    "variants": [
      {
        "sku": "TEE-001-M-BLK",
        "name": "Medium / Black",
        "optionValues": {"size": "M", "color": "Black"},
        "price": 29.99,
        "stockQuantity": 40
      }
    ]
  }' | jq
```

## Database

Flyway migration `V1__init_schema.sql` creates:

- `categories` (hierarchical)
- `products` (JSONB attributes, text[] tags)
- `product_variants`
- `product_images`
- `reviews`

Root category `All Products` is seeded.

## Next steps

- Wire JWT validation at gateway (or optional resource-server here)
- Elasticsearch projection via `PRODUCT_*` events (search-service)
- Consume `OrderCreated` for soft reservation (inventory-service owns hard reservations)
