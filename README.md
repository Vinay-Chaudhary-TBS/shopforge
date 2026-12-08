# ShopForge - Microservice E-Commerce Architecture

## Overview
ShopForge is a cloud-native e-commerce platform built with microservices architecture using Java Spring Boot and Docker. It demonstrates best practices for distributed systems, infrastructure design, and system architecture patterns.

## Architecture Principles

### Core Principles
1. **Domain-Driven Design (DDD)** - Services aligned with business domains
2. **API-First Design** - Contract-first development with OpenAPI/Swagger
3. **Event-Driven Architecture** - Async communication via message brokers
4. **Observability-First** - Metrics, logs, traces built-in
5. **Resilience Patterns** - Circuit breakers, retries, bulkheads
6. **Security by Default** - Zero-trust, JWT/OAuth2, mTLS
7. **Infrastructure as Code** - Docker, Kubernetes, Terraform ready

## Service Boundaries

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           API Gateway (Spring Cloud Gateway)                 │
│                              Port: 8080                                      │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
        ┌───────────────┬─────────────┼─────────────┬───────────────┐
        ▼               ▼             ▼             ▼               ▼
┌───────────────┐ ┌─────────────┐ ┌─────────┐ ┌─────────────┐ ┌───────────────┐
│  User Svc     │ │ Product Svc │ │Order Svc│ │ Payment Svc │ │ Inventory Svc │
│  Port: 8081   │ │ Port: 8082  │ │Port:8083│ │ Port: 8084  │ │ Port: 8085    │
└───────────────┘ └─────────────┘ └─────────┘ └─────────────┘ └───────────────┘
        │               │             │             │               │
        └───────────────┴─────────────┼─────────────┴───────────────┘
                                      ▼
                    ┌───────────────────────────────┐
                    │     Message Broker (Kafka)     │
                    │     Event Store / CQRS         │
                    └───────────────────────────────┘
                                      │
        ┌───────────────┬─────────────┼─────────────┬───────────────┐
        ▼               ▼             ▼             ▼               ▼
┌───────────────┐ ┌─────────────┐ ┌─────────┐ ┌─────────────┐ ┌───────────────┐
│Notification   │ │ Shipping    │ │Analytics│ │  Search     │ │  Cache        │
│  Service      │ │  Service    │ │ Service │ │  Service    │ │  (Redis)      │
└───────────────┘ └─────────────┘ └─────────┘ └─────────────┘ └───────────────┘
```

## Services Details

### 1. API Gateway (`api-gateway`)
- **Tech**: Spring Cloud Gateway
- **Responsibilities**: 
  - Request routing & load balancing
  - Authentication & authorization (JWT validation)
  - Rate limiting & throttling
  - Request/response transformation
  - Circuit breaker integration
  - SSL termination
- **Patterns**: Gateway Pattern, Backend for Frontend (BFF)

### 2. User Service (`user-service`)
- **Tech**: Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Domain**: User management, authentication, profiles, addresses
- **API**: REST + gRPC (internal)
- **Events Published**: `UserCreated`, `UserUpdated`, `UserDeleted`
- **Events Consumed**: None
- **Database**: PostgreSQL (users, roles, addresses tables)

### 3. Product Service (`product-service`)
- **Tech**: Spring Boot 3.x, Spring Data JPA, PostgreSQL (JSONB), Redis (cache, phase 2)
- **Domain**: Product catalog, categories, attributes, variants, reviews
- **API**: REST + gRPC
- **Events Published**: `ProductCreated`, `ProductUpdated`, `ProductDeleted`, `StockChanged`
- **Events Consumed**: `OrderCreated` (for reservation)
- **Database**: PostgreSQL (products, categories, variants, images); product attributes stored as JSONB
- **Search**: Served by `search-service` (Elasticsearch read model), not by this service. See [Product Service Data Strategy](#product-service-data-strategy).

### 4. Order Service (`order-service`)
- **Tech**: Spring Boot 3.x, Spring Data JPA, PostgreSQL, State Machine
- **Domain**: Order lifecycle, cart, checkout, order history
- **API**: REST + gRPC
- **Events Published**: `OrderCreated`, `OrderConfirmed`, `OrderCancelled`, `OrderShipped`
- **Events Consumed**: `PaymentCompleted`, `InventoryReserved`, `ShippingCreated`
- **Database**: PostgreSQL (orders, order_items, carts)
- **Patterns**: Saga Pattern (choreography), State Machine

### 5. Payment Service (`payment-service`)
- **Tech**: Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Domain**: Payment processing, refunds, payment methods, transactions
- **API**: REST + gRPC
- **Events Published**: `PaymentAuthorized`, `PaymentCaptured`, `PaymentFailed`, `RefundProcessed`
- **Events Consumed**: `OrderCreated`
- **Database**: PostgreSQL (payments, transactions, payment_methods)
- **Integrations**: Stripe, PayPal (adapters)
- **Security**: PCI DSS compliance considerations

### 6. Inventory Service (`inventory-service`)
- **Tech**: Spring Boot 3.x, Spring Data JPA, PostgreSQL, Redis
- **Domain**: Stock management, reservations, warehouse management
- **API**: REST + gRPC
- **Events Published**: `StockReserved`, `StockReleased`, `StockAdjusted`, `LowStockAlert`
- **Events Consumed**: `OrderCreated`, `OrderCancelled`, `ProductCreated`
- **Database**: PostgreSQL (inventory, warehouses, reservations)
- **Cache**: Redis (real-time stock levels)
- **Patterns**: Event Sourcing for audit trail

### 7. Notification Service (`notification-service`)
- **Tech**: Spring Boot 3.x, Spring Mail, WebSocket, Firebase/APNs
- **Domain**: Email, SMS, Push, In-app notifications
- **API**: gRPC (internal), WebSocket (real-time)
- **Events Consumed**: All domain events
- **Templates**: Thymeleaf/FreeMarker for email templates
- **Queue**: Kafka consumer groups per notification type

### 8. Shipping Service (`shipping-service`)
- **Tech**: Spring Boot 3.x, Spring Data JPA, PostgreSQL
- **Domain**: Shipment tracking, carrier integration, labels
- **API**: REST + gRPC
- **Events Published**: `ShipmentCreated`, `ShipmentUpdated`, `ShipmentDelivered`
- **Events Consumed**: `OrderConfirmed`
- **Integrations**: FedEx, UPS, DHL adapters

### 9. Search Service (`search-service`)
- **Tech**: Spring Boot 3.x, Elasticsearch
- **Domain**: Full-text search, filters, faceted navigation, autocomplete
- **API**: REST
- **Events Consumed**: `ProductCreated`, `ProductUpdated`, `ProductDeleted`
- **Index**: Products, categories, attributes

### 10. Analytics Service (`analytics-service`)
- **Tech**: Spring Boot 3.x, ClickHouse/Apache Druid, Kafka Streams
- **Domain**: Business metrics, dashboards, reporting
- **API**: REST (GraphQL optional)
- **Events Consumed**: All domain events
- **Storage**: ClickHouse for OLAP queries

## Infrastructure Components

### Service Mesh & Communication
```
┌────────────────────────────────────────────────────────────┐
                    Service Mesh (Istio/Linkerd)
└────────────────────────────────────────────────────────────┘
         │              │              │              │
    mTLS           Traffic          Observability   Resilience
    Encryption     Management       (Metrics,       (Circuit
                                            Logs,        Breakers,
                                            Traces)      Retries)
```

### Message Broker: Apache Kafka
- **Topics**: 
  - `user-events` (UserCreated, UserUpdated, UserDeleted)
  - `product-events` (ProductCreated, ProductUpdated, ProductDeleted, StockChanged)
  - `order-events` (OrderCreated, OrderConfirmed, OrderCancelled, OrderShipped)
  - `payment-events` (PaymentAuthorized, PaymentCaptured, PaymentFailed, RefundProcessed)
  - `inventory-events` (StockReserved, StockReleased, StockAdjusted, LowStockAlert)
  - `shipping-events` (ShipmentCreated, ShipmentUpdated, ShipmentDelivered)
  - `notification-events` (all events for notification routing)
- **Schema Registry**: Confluent Schema Registry (Avro/Protobuf)
- **Partitions**: Based on aggregate ID (userId, orderId, productId)

### Databases
| Service | Primary DB | Read Replicas | Purpose |
|---------|-----------|---------------|---------|
| User | PostgreSQL | Yes | ACID transactions |
| Product | PostgreSQL (+ Redis cache) | Yes | Catalog (source of truth) |
| Order | PostgreSQL | Yes | ACID + Event Store |
| Payment | PostgreSQL | Yes | PCI compliance |
| Inventory | PostgreSQL + Redis | Yes | Stock + Cache |
| Search | Elasticsearch | n/a | Product search read model (built from Kafka events) |
| Shipping | PostgreSQL | Yes | Shipment tracking |

### Caching Strategy
- **Redis Cluster**: Distributed caching
- **Levels**:
  - L1: Local cache (Caffeine) - hot data, TTL 1min
  - L2: Redis - shared cache, TTL 5-60min
  - L3: Database - source of truth
- **Patterns**: Cache-Aside, Read-Through, Write-Behind

### Observability Stack
```
┌─────────────────────────────────────────────────────────────┐
                      OpenTelemetry Collector                  │
└─────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│   Prometheus  │    │    Grafana    │    │    Jaeger     │
│   (Metrics)   │    │  (Dashboards) │    │  (Traces)     │
└───────────────┘    └───────────────┘    └───────────────┘
         │                    │                    │
         └────────────────────┴────────────────────┘
                          │
                          ▼
                 ┌─────────────────┐
                 │  Alertmanager   │
                 │  (Alerts)       │
                 └─────────────────┘
```

### Security Architecture
- **Authentication**: OAuth2/OIDC with Keycloak/Auth0
- **Authorization**: RBAC + ABAC (Policy-based)
- **API Security**: JWT validation at Gateway, mTLS service-to-service
- **Secrets**: HashiCorp Vault / AWS Secrets Manager / Kubernetes Secrets
- **Audit**: All API calls logged with correlation IDs

## Deployment Architecture

### Local Development (Docker Compose)
```yaml
services:
  - postgres (shared instance, separate databases)
  - kafka + zookeeper
  - redis
  - elasticsearch
  - keycloak
  - prometheus + grafana
  - jaeger
  - mailhog (email testing)
```

### Kubernetes (Production)
```
Namespace: shopforge
├── ingress-nginx (Ingress Controller)
├── cert-manager (TLS Certificates)
├── external-secrets (Secret Management)
├── monitoring (Prometheus, Grafana, Alertmanager)
├── logging (Loki, Promtail, Grafana)
├── tracing (Jaeger)
├── kafka (Strimzi Operator)
├── redis (Redis Operator)
├── postgres (CloudNativePG Operator)
├── elasticsearch (ECK Operator)
└── services (10+ Deployments with HPA)
```

## Product Service Data Strategy

### Decision
Start `product-service` with **PostgreSQL only**. Add other technologies when a concrete need appears, not before.

### Why PostgreSQL
- Products, categories, variants, prices and reviews are relational and need transactions (for example, creating a product together with its variants).
- Products differ in attributes (a shirt has size and color, a laptop has RAM and CPU). A `JSONB` column with a GIN index stores these without a separate document database.
- Built-in full-text search (`tsvector`) and `pg_trgm` cover basic lookup and typo tolerance for early development.
- The stack already uses PostgreSQL, Flyway and Spring Data JPA (see `auth-service`).

### Options considered

| Option | Use it when | Trade-off |
|--------|-------------|-----------|
| PostgreSQL + JSONB (chosen) | Most catalogs | Less powerful search than a dedicated engine |
| MongoDB | Deeply nested, highly varied documents with few relations | Weaker cross-document transactions; a second database to operate |
| Elasticsearch / OpenSearch | Facets, autocomplete, relevance ranking, large catalogs | Heavy to run; a search index, not a source of truth |
| Redis | Caching hot product reads | Cache invalidation to manage |
| MinIO / S3 | Product images and files | Store only URLs in PostgreSQL |

### Phased rollout
1. **Phase 1 - Core catalog**: `product-service` with PostgreSQL and Kafka. Tables: `products`, `categories`, `product_variants`, `product_images`; attributes in JSONB. Publishes `ProductCreated`, `ProductUpdated`, `ProductDeleted`. Basic search via PostgreSQL full-text.
2. **Phase 2 - Caching**: Redis cache-aside for product detail and category reads, with eviction on product events.
3. **Phase 3 - Search**: `search-service` consumes product events from Kafka and builds an Elasticsearch index (CQRS read model). `product-service` stays on PostgreSQL.
4. **Images**: MinIO in Docker Compose (S3-compatible, so code works unchanged against S3 later).

### Why Elasticsearch is not inside product-service
`search-service` already consumes `ProductCreated`, `ProductUpdated` and `ProductDeleted` to build the search index. Running Elasticsearch in both services would duplicate work. Keeping `product-service` as the source of truth and `search-service` as the read model also lets local development postpone running Elasticsearch, which needs considerable memory.

### When to revisit
Bring Elasticsearch in earlier if the catalog grows to millions of products or if search quality becomes the main feature.

## Data Consistency Patterns

### Saga Pattern (Choreography)
```
Order Service                 Payment Service              Inventory Service
    │                              │                              │
    ├── OrderCreated ──────────────►│                              │
    │                              ├── PaymentAuthorized ────────►│
    │                              │                              ├── StockReserved
    │                              │◄─────────────────────────────┤
    │◄─────────────────────────────┤                              │
    ├── OrderConfirmed ───────────►│                              │
    │                              │                              │
```

### Event Sourcing (Inventory)
- Every stock change is an event
- Current state = replay of events
- Snapshots for performance
- Audit trail built-in

### CQRS (Product Search)
- Write model: PostgreSQL (commands)
- Read model: Elasticsearch (queries)
- Async projection via Kafka

## API Design Standards

### REST Conventions
- Resource-oriented URLs
- Proper HTTP verbs (GET, POST, PUT, PATCH, DELETE)
- Standard status codes
- Pagination: `page`, `size`, `sort`
- Filtering: `?field=value`
- Versioning: URL path `/api/v1/`

### Error Response Format
```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/v1/products",
  "requestId": "req-abc123",
  "errors": [
    {
      "field": "price",
      "message": "Price must be positive",
      "code": "VALIDATION_ERROR"
    }
  ]
}
```

### gRPC for Internal Communication
- Protobuf definitions in shared module
- Unary + Streaming RPCs
- Deadline propagation
- Retry policies

## Resilience Patterns Implementation

### Circuit Breaker (Resilience4j)
```yaml
resilience4j:
  circuitbreaker:
    instances:
      paymentService:
        registerHealthIndicator: true
        slidingWindowSize: 10
        minimumNumberOfCalls: 5
        permittedNumberOfCallsInHalfOpenState: 3
        automaticTransitionFromOpenToHalfOpenEnabled: true
        waitDurationInOpenState: 30s
        failureRateThreshold: 50
```

### Retry with Exponential Backoff
```yaml
resilience4j:
  retry:
    instances:
      inventoryService:
        maxAttempts: 3
        waitDuration: 500ms
        enableExponentialBackoff: true
        exponentialBackoffMultiplier: 2
```

### Bulkhead
```yaml
resilience4j:
  bulkhead:
    instances:
      searchService:
        maxConcurrentCalls: 20
        maxWaitDuration: 100ms
```

### TimeLimiter
```yaml
resilience4j:
  timelimiter:
    instances:
      externalApi:
        timeoutDuration: 5s
        cancelRunningFuture: true
```

## Testing Strategy

### Test Pyramid
```
         ┌─────────────┐
         │  Contract   │  ← Pact/Spring Cloud Contract
         │   Tests     │
        ┌───────────────┐
        │ Integration   │  ← Testcontainers, @SpringBootTest
        │   Tests       │
       ┌─────────────────┐
       │   Component     │  ← @SpringBootTest + MockMvc
       │    Tests        │
      ┌───────────────────┐
      │    Unit Tests     │  ← JUnit 5, Mockito, AssertJ
      └───────────────────┘
```

### Chaos Engineering
- LitmusChaos / Chaos Mesh for Kubernetes
- Failure injection: latency, errors, pod kills
- Game days scheduled monthly

## CI/CD Pipeline

```yaml
stages:
  - lint: checkstyle, spotbugs, sonarcloud
  - test: unit, integration, contract
  - build: docker multi-stage, SBOM, cosign sign
  - security: trivy, dependency-check, SAST
  - deploy-staging: helm, argocd, canary
  - e2e: playwright, postman
  - deploy-prod: blue-green, feature flags
```

## Development Workflow

### Local Development
```bash
# Start all infrastructure
docker-compose -f docker-compose.infra.yml up -d

# Start specific service
cd services/user-service
./mvnw spring-boot:run -Dspring.profiles.active=local

# Or run all services
docker-compose -f docker-compose.yml up -d
```

### Database Migrations
- Flyway for schema migrations
- Versioned: `V1__init.sql`, `V2__add_index.sql`
- Repeatable: `R__views.sql`
- Run on startup (configurable)

### Feature Flags
- Unleash / LaunchDarkly / Spring Cloud Config
- Gradual rollout, kill switches
- Per-user, per-service, percentage-based

## Performance Targets

| Metric | Target |
|--------|--------|
| API Latency (p99) | < 200ms |
| API Latency (p50) | < 50ms |
| Throughput | 10,000 RPS |
| Availability | 99.99% |
| Error Rate | < 0.1% |
| Deployment Frequency | Daily |
| Lead Time | < 1 hour |
| MTTR | < 15 minutes |

## Monitoring & Alerting

### Key Metrics (RED Method)
- **Rate**: Requests per second
- **Errors**: Error rate by type
- **Duration**: Latency percentiles (p50, p95, p99)

### USE Method (Resources)
- **Utilization**: CPU, Memory, Disk, Network
- **Saturation**: Queue lengths, connection pools
- **Errors**: Hardware/OS errors

### Golden Signals Alerts
- High error rate > 1% for 5min
- High latency p99 > 500ms for 5min
- Saturation > 80% for 10min
- Traffic drop > 50% for 5min

## Disaster Recovery

### RPO/RTO Targets
- **RPO**: < 1 minute (async replication)
- **RTO**: < 15 minutes (automated failover)

### Backup Strategy
- PostgreSQL: Continuous archiving (WAL-G), daily base backups
- Kafka: MirrorMaker2 cross-cluster replication
- Redis: AOF + RDB snapshots
- Elasticsearch: Snapshot lifecycle management (SLM)

## Future Enhancements

1. **GraphQL Federation** - Unified API gateway
2. **Event Mesh** - Solace/Confluent for hybrid cloud
3. **Service Mesh** - Istio for advanced traffic management
4. **ML/AI Integration** - Recommendations, fraud detection
5. **Multi-region** - Active-active deployment
6. **Serverless** - Knative for burst workloads