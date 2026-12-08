# ShopForge Frontend

Single React app for **auth** and **product catalog**.

| Area | Routes | Backend |
|------|--------|---------|
| Home | `/` | — |
| Auth | `/login`, `/register`, `/profile`, `/change-password` | auth-service `:8081` |
| Catalog | `/catalog`, `/products/*`, `/categories` | product-service `:8082` |

**Dev:** http://localhost:5173

## Quick start

```bash
# Terminals: auth-service :8081, product-service :8082
npm install
npm run dev
```

Vite proxies:

- `/api/*` → `http://localhost:8081/api/*` (auth)
- `/product-api/*` → `http://localhost:8082/api/*` (product)

## Environment

| Variable | Dev default | Purpose |
|----------|-------------|---------|
| `VITE_AUTH_API_URL` | `/api/v1` (proxy) | Auth API |
| `VITE_PRODUCT_API_URL` | `/product-api/v1` (proxy) | Product API |

## Scripts

```bash
npm run dev       # Vite on :5173
npm run build     # production build
npm run preview   # preview build
```

## Docker

```bash
docker build -t shopforge-frontend \
  --build-arg VITE_AUTH_API_URL=http://localhost:8081/api/v1 \
  --build-arg VITE_PRODUCT_API_URL=http://localhost:8082/api/v1 .
docker run -p 5173:80 shopforge-frontend
```

## Stack

React 18 · React Router 6 · Axios · Vite 5 · shared dark design system
