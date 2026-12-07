# ShopForge Auth Frontend

React + Vite frontend for the **ShopForge Auth Service**.

## Features

- Register / Login
- JWT access + refresh token handling (auto-refresh on 401)
- Protected routes
- Profile view & edit
- Change password
- Clean dark UI

## Quick start

### 1. Start the auth backend

```bash
cd ../auth-service
docker compose up -d --build
# or: mvn spring-boot:run
```

Backend should be available at **http://localhost:8081**.

### 2. Install & run the frontend

```bash
cd auth-frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

The Vite dev server proxies `/api` → `http://localhost:8081`, so you usually don’t need to set `VITE_API_URL`.

### 3. Optional: point at a remote API

```bash
cp .env.example .env
# edit VITE_API_URL=http://your-backend:8081/api/v1
npm run dev
```

## Scripts

| Command         | Description              |
|-----------------|--------------------------|
| `npm run dev`   | Dev server (port 5173)   |
| `npm run build` | Production build         |
| `npm run preview` | Preview production build |

## Project structure

```
src/
├── components/     # Navbar, ProtectedRoute, Alert
├── context/        # AuthContext (login, register, tokens)
├── pages/          # Home, Login, Register, Profile, ChangePassword
├── services/       # axios API client + authService
└── styles/         # Global CSS
```

## Auth flow

1. **Login / Register** → store `accessToken` + `refreshToken` in `localStorage`
2. **Axios interceptor** attaches `Authorization: Bearer <accessToken>`
3. On **401**, interceptor calls `/auth/refresh`, rotates tokens, retries request
4. **Logout** revokes refresh token and clears storage

## Backend endpoints used

| Method | Path                         | Auth |
|--------|------------------------------|------|
| POST   | `/api/v1/auth/register`      | No   |
| POST   | `/api/v1/auth/login`         | No   |
| POST   | `/api/v1/auth/refresh`       | No   |
| POST   | `/api/v1/auth/logout`        | Yes  |
| GET    | `/api/v1/auth/me`            | Yes  |
| PATCH  | `/api/v1/auth/me`            | Yes  |
| POST   | `/api/v1/auth/change-password` | Yes |

## CORS

The auth-service allows `http://localhost:5173` by default (see `CORS_ORIGINS` in docker-compose / application.yml). If you change the frontend port, update that value.
