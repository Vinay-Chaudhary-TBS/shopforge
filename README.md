What’s included
Spring Boot 3.2 / Java 21 microservice aligned with the ShopForge User Service (port 8081):

Area	Contents
Auth	Register, login, JWT access + refresh tokens, token rotation, logout
Profile	Get/update current user, change password
Security	Spring Security + JWT filter, BCrypt, RBAC (ROLE_USER, ROLE_ADMIN, ROLE_SUPPORT)
Data	PostgreSQL + Flyway (users, roles, addresses, refresh_tokens, …)
Events	Kafka publisher for UserCreated / UserUpdated / UserDeleted → user-events
API docs	springdoc OpenAPI / Swagger UI
Ops	Actuator, Resilience4j config, multi-stage Dockerfile, README
Structure (high level)
Text
auth-service/
├── pom.xml
├── Dockerfile
├── README.md
├── src/main/java/com/shopforge/auth/
│   ├── AuthServiceApplication.java
│   ├── config/          (Security, Kafka, OpenAPI)
│   ├── controller/      (AuthController)
│   ├── dto/
│   ├── entity/
│   ├── event/
│   ├── exception/
│   ├── repository/
│   ├── security/        (JwtService, filter, UserPrincipal)
│   └── service/
└── src/main/resources/
    ├── application.yml
    └── db/migration/V1__init_schema.sql
Unzip and run with a local Postgres (and optionally Kafka) using the defaults in application.yml, or point the env vars at your infrastructure.

how to run this service
Here’s a practical guide to run the auth-service.

1. Prerequisites
JDK 21+
Maven 3.9+ (or use the Maven wrapper if you add one)
Docker (recommended for Postgres / Kafka / Redis)
2. Start infrastructure (Docker)
Minimal set for local run:

Bash
# PostgreSQL
docker run -d --name shopforge-postgres \
  -e POSTGRES_USER=shopforge \
  -e POSTGRES_PASSWORD=shopforge \
  -e POSTGRES_DB=auth_db \
  -p 5432:5432 \
  postgres:16

# Kafka (simple single-node for local)
docker run -d --name shopforge-kafka \
  -p 9092:9092 \
  apache/kafka:latest
Optional:

Bash
# Redis (only if you enable caching later)
docker run -d --name shopforge-redis -p 6379:6379 redis:7-alpine

# MailHog for email testing (forgot-password / verify-email later)
docker run -d --name shopforge-mailhog -p 1025:1025 -p 8025:8025 mailhog/mailhog
3. Run the service
From the unzipped project root:

Bash
cd auth-service

# Option A – Maven
mvn spring-boot:run -Dspring-boot.run.profiles=local

# Option B – build then run the jar
mvn -DskipTests package
java -jar target/auth-service-1.0.0-SNAPSHOT.jar --spring.profiles.active=local
The service starts on [localhost](http://localhost:8081/).

4. Verify it’s up
Check	URL
Health	[localhost/actuator/health](http://localhost:8081/actuator/health)
Swagger UI	[localhost/swagger-ui.html](http://localhost:8081/swagger-ui.html)
OpenAPI JSON	[localhost/api-docs](http://localhost:8081/api-docs)
5. Quick smoke test (register + login)
Bash
# Register
curl -s -X POST http://localhost:8081/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@shopforge.local",
    "password": "Password123!",
    "firstName": "Demo",
    "lastName": "User"
  }' | jq

# Login
curl -s -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@shopforge.local",
    "password": "Password123!"
  }' | jq
Copy the accessToken from the login response and call a protected endpoint:

Bash
curl -s http://localhost:8081/api/v1/auth/me \
  -H "Authorization: Bearer <accessToken>" | jq
6. Useful environment overrides
Variable	Default	Purpose
SERVER_PORT	8081	HTTP port
DB_HOST / DB_PORT / DB_NAME	localhost / 5432 / auth_db	Postgres
DB_USER / DB_PASSWORD	shopforge / shopforge	DB credentials
KAFKA_BOOTSTRAP_SERVERS	localhost:9092	Kafka
JWT_SECRET	(long default in application.yml)	Must be ≥ 256 bits
SPRING_PROFILES_ACTIVE	local	Profile
Example:

Bash
export DB_HOST=localhost
export JWT_SECRET="your-very-long-secret-key-at-least-32-chars"
mvn spring-boot:run -Dspring-boot.run.profiles=local
7. Run with Docker (after building)
Bash
# Build image
docker build -t shopforge/auth-service:1.0.0 .

# Run (link to existing Postgres + Kafka network or use host networking)
docker run -d --name auth-service \
  -p 8081:8081 \
  -e SPRING_PROFILES_ACTIVE=docker \
  -e DB_HOST=host.docker.internal \
  -e KAFKA_BOOTSTRAP_SERVERS=host.docker.internal:9092 \
  -e JWT_SECRET="your-very-long-secret-key-at-least-32-chars" \
  shopforge/auth-service:1.0.0
Notes

Flyway runs automatically on startup and creates tables + default roles (ROLE_USER, ROLE_ADMIN, ROLE_SUPPORT).
If Kafka is not running, registration/login still works; event publishing will log errors (non-blocking).
For a full ShopForge stack later, use the shared docker-compose.infra.yml mentioned in the architecture doc.
write docker compose file
Created docker-compose.yml and updated the zip.

File:

auth-service.zip
(includes docker-compose.yml)

What’s in the compose stack
Service	Image / Build	Ports	Purpose
postgres	postgres:16-alpine	5432	Auth DB (auth_db)
kafka	bitnami/kafka:3.7 (KRaft)	9092	user-events topic
redis	redis:7-alpine	6379	Cache (ready for use)
mailhog	mailhog/mailhog	1025 (SMTP), 8025 (UI)	Email testing
auth-service	Built from local Dockerfile	8081	The Spring Boot service
How to run
Bash
# 1. Unzip (if needed)
unzip auth-service.zip
cd auth-service

# 2. Build + start everything
docker compose up -d --build

# 3. Follow logs
docker compose logs -f auth-service

# 4. Check health
curl http://localhost:8081/actuator/health
Swagger UI: [localhost/swagger-ui.html](http://localhost:8081/swagger-ui.html)
MailHog UI: [localhost](http://localhost:8025/)

Useful commands
Bash
# Stop and remove containers (keep volumes)
docker compose down

# Stop and wipe data volumes
docker compose down -v

# Rebuild only the auth-service after code changes
docker compose up -d --build auth-service

# Shell into the running service
docker compose exec auth-service sh