# ShopForge Auth Service

Authentication and User Management microservice for the **ShopForge** e-commerce platform.

## Overview

This service implements the **User Service** domain from the ShopForge architecture:

- User registration & authentication (JWT)
- Profile management
- Role-based access control (RBAC)
- Refresh token rotation
- Domain events published to Kafka (`user-events` topic)
- Flyway-managed PostgreSQL schema
- Resilience4j circuit breaker / retry ready
- OpenAPI / Swagger documentation

**Port:** `8081`

## Tech Stack

| Component        | Technology              |
|------------------|-------------------------|
| Runtime          | Java 21                 |
| Framework        | Spring Boot 3.2.x       |
| Security         | Spring Security + JWT   |
| Persistence      | Spring Data JPA + PostgreSQL |
| Migrations       | Flyway                  |
| Messaging        | Apache Kafka            |
| Cache (optional) | Redis                   |
| Docs             | springdoc-openapi       |
| Build            | Maven                   |

## Quick Start (Local)

### Prerequisites

- JDK 21+
- Docker & Docker Compose (for infrastructure)
- Maven 3.9+

### 1. Start infrastructure

```bash
# From project root (or use the shared docker-compose.infra.yml)
docker run -d --name postgres -e POSTGRES_USER=shopforge -e POSTGRES_PASSWORD=shopforge -e POSTGRES_DB=auth_db -p 5432:5432 postgres:16
docker run -d --name kafka -p 9092:9092 apache/kafka:latest   # or use a full Kafka + Zookeeper setup
```

### 2. Run the service

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

Or with Maven wrapper if present:

```bash
mvn spring-boot:run -Dspring.profiles.active=local
```

### 3. Explore the API

- Swagger UI: http://localhost:8081/swagger-ui.html
- OpenAPI JSON: http://localhost:8081/api-docs
- Health: http://localhost:8081/actuator/health

## Main Endpoints

| Method | Path                        | Description                     | Auth |
|--------|-----------------------------|---------------------------------|------|
| POST   | `/api/v1/auth/register`     | Register new user               | No   |
| POST   | `/api/v1/auth/login`        | Login → access + refresh tokens | No   |
| POST   | `/api/v1/auth/refresh`      | Rotate tokens                   | No   |
| POST   | `/api/v1/auth/logout`       | Revoke refresh token            | Yes  |
| GET    | `/api/v1/auth/me`           | Current user profile            | Yes  |
| PATCH  | `/api/v1/auth/me`           | Update profile                  | Yes  |
| POST   | `/api/v1/auth/change-password` | Change password              | Yes  |

## Configuration

Key environment variables / properties:

| Property / Env                    | Default                          | Description                |
|-----------------------------------|----------------------------------|----------------------------|
| `SERVER_PORT`                     | 8081                             | HTTP port                  |
| `DB_HOST` / `DB_PORT` / `DB_NAME` | localhost:5432/auth_db           | PostgreSQL                 |
| `DB_USER` / `DB_PASSWORD`         | shopforge / shopforge            | DB credentials             |
| `KAFKA_BOOTSTRAP_SERVERS`         | localhost:9092                   | Kafka                      |
| `JWT_SECRET`                      | (long default in yml)            | HMAC signing key (≥256 bit)|
| `JWT_ACCESS_EXPIRATION`           | 900000 (15 min)                  | Access token TTL (ms)      |
| `JWT_REFRESH_EXPIRATION`          | 604800000 (7 days)               | Refresh token TTL (ms)     |
| `CORS_ORIGINS`                    | http://localhost:3000,8080       | Allowed origins            |

## Domain Events

Published to topic `user-events` (keyed by `userId`):

- `UserCreated`
- `UserUpdated`
- `UserDeleted`

## Security Notes

- Passwords are hashed with BCrypt (strength 12).
- Refresh tokens are stored as SHA-256 hashes.
- Access tokens are short-lived JWTs; refresh tokens support rotation.
- Service is designed to sit behind the API Gateway which also validates JWTs.

## Building a Docker Image

```bash
docker build -t shopforge/auth-service:1.0.0 .
```

## Project Structure

```
auth-service/
├── src/main/java/com/shopforge/auth/
│   ├── config/          # Security, Kafka, OpenAPI
│   ├── controller/      # REST controllers
│   ├── dto/             # Request / Response objects
│   ├── entity/          # JPA entities
│   ├── event/           # Domain events + publisher
│   ├── exception/       # Exception hierarchy + handler
│   ├── repository/      # Spring Data repositories
│   ├── security/        # JWT filter, JwtService, UserPrincipal
│   └── service/         # Business logic
├── src/main/resources/
│   ├── application.yml
│   └── db/migration/    # Flyway scripts
├── Dockerfile
├── pom.xml
└── README.md
``` 


# ShopForge Auth Service

A Spring Boot authentication service with PostgreSQL, Kafka, Redis, and MailHog support.

---

## Table of Contents

- [Verify It's Up](#verify-its-up)
- [Quick Smoke Test (Register + Login)](#quick-smoke-test-register--login)
- [Useful Environment Overrides](#useful-environment-overrides)
- [Run with Docker](#run-with-docker)
- [Docker Compose Stack](#docker-compose-stack)
  - [What's in the Compose Stack](#whats-in-the-compose-stack)
  - [How to Run](#how-to-run)
  - [Useful Commands](#useful-commands)
  - [Notes](#notes)

---

## Verify It's Up

| Check | URL |
|-------|-----|
| Health | [http://localhost:8081/actuator/health](http://localhost:8081/actuator/health) |
| Swagger UI | [http://localhost:8081/swagger-ui.html](http://localhost:8081/swagger-ui.html) |
| OpenAPI JSON | [http://localhost:8081/api-docs](http://localhost:8081/api-docs) |

---

## Quick Smoke Test (Register + Login)

### Register

```bash
curl -s -X POST http://localhost:8081/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@shopforge.local",
    "password": "Password123!",
    "firstName": "Demo",
    "lastName": "User"
  }' | jq
```

### Login

```bash
curl -s -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@shopforge.local",
    "password": "Password123!"
  }' | jq
```

Copy the `accessToken` from the login response and call a protected endpoint:

```bash
curl -s http://localhost:8081/api/v1/auth/me \
  -H "Authorization: Bearer <accessToken>" | jq
```

---

## Useful Environment Overrides

| Variable | Default | Purpose |
|----------|---------|---------|
| `SERVER_PORT` | `8081` | HTTP port |
| `DB_HOST` / `DB_PORT` / `DB_NAME` | `localhost` / `5432` / `auth_db` | Postgres |
| `DB_USER` / `DB_PASSWORD` | `shopforge` / `shopforge` | DB credentials |
| `KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092` | Kafka |
| `JWT_SECRET` | *(long default in `application.yml`)* | Must be ≥ 256 bits |
| `SPRING_PROFILES_ACTIVE` | `local` | Profile |

**Example:**

```bash
export DB_HOST=localhost
export JWT_SECRET="your-very-long-secret-key-at-least-32-chars"
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

---

## Run with Docker (after building)

### Build image

```bash
docker build -t shopforge/auth-service:1.0.0 .
```

### Run (link to existing Postgres + Kafka network or use host networking)

```bash
docker run -d --name auth-service \
  -p 8081:8081 \
  -e SPRING_PROFILES_ACTIVE=docker \
  -e DB_HOST=host.docker.internal \
  -e KAFKA_BOOTSTRAP_SERVERS=host.docker.internal:9092 \
  -e JWT_SECRET="your-very-long-secret-key-at-least-32-chars" \
  shopforge/auth-service:1.0.0
```

### Notes

- Flyway runs automatically on startup and creates tables + default roles (`ROLE_USER`, `ROLE_ADMIN`, `ROLE_SUPPORT`).
- If Kafka is not running, registration/login still works; event publishing will log errors (non-blocking).
- For a full ShopForge stack later, use the shared `docker-compose.infra.yml` mentioned in the architecture doc.

---

## Docker Compose Stack

The project includes a `docker-compose.yml` that brings up the full local development environment.

### What's in the Compose Stack

| Service | Image / Build | Ports | Purpose |
|---------|---------------|-------|---------|
| `postgres` | `postgres:16-alpine` | `5432` | Auth DB (`auth_db`) |
| `kafka` | `bitnami/kafka:3.7` (KRaft) | `9092` | `user-events` topic |
| `redis` | `redis:7-alpine` | `6379` | Cache (ready for use) |
| `mailhog` | `mailhog/mailhog` | `1025` (SMTP), `8025` (UI) | Email testing |
| `auth-service` | Built from local Dockerfile | `8081` | The Spring Boot service |

### How to Run

```bash
# 1. Unzip (if needed)
unzip auth-service.zip
cd auth-service

# 2. Build + start everything
docker compose up -d --build

# 3. Follow logs
docker compose logs -f auth-service

# 4. Check health
curl http://localhost:8081/actuator/health
```

**UIs:**

- Swagger UI: [http://localhost:8081/swagger-ui.html](http://localhost:8081/swagger-ui.html)
- MailHog UI: [http://localhost:8025](http://localhost:8025)

### Useful Commands

```bash
# Stop and remove containers (keep volumes)
docker compose down

# Stop and wipe data volumes
docker compose down -v

# Rebuild only the auth-service after code changes
docker compose up -d --build auth-service

# Shell into the running service
docker compose exec auth-service sh
```

### Notes

- First start can take ~1–2 minutes while Kafka becomes healthy and the service runs Flyway migrations.
- JWT secret and DB credentials are set for **local dev only** — change them for any shared/staging environment.
- The service waits for Postgres, Kafka, and Redis healthchecks before starting.