# Backend Integration Notes & Observations

This document records architectural observations regarding the Macra Kitchen backend API contracts and behavior without modifying any backend code.

---

## 1. Route Prefix Inconsistencies

The Macra backend serves endpoints across two primary namespaces:

- `/api/v1/...` (typically RESTful standard resources, e.g. `POST /api/v1/inventory`, `GET /api/v1/stores`, `POST /api/v1/auth/login`)
- `/kitchen/...` (typically specialized domain aggregation and kitchen mutations, e.g. `GET /kitchen/inventory/:id`, `GET /kitchen/recipes`, `POST /kitchen/purchasing/:id/place`)

These routes represent existing production contracts and must be strictly preserved during frontend refactoring. All 72 active routes are machine-validated via `docs/refactor/endpoints.baseline.json` and `scripts/check-endpoints.js`.

---

## 2. Authentication & Session Strategy

- **Native (Expo / Mobile):** Access token stored in memory (`_accessToken`); refresh token stored in `expo-secure-store`.
- **Web Platform:** Access token stored in memory; refresh token managed via `httpOnly` cookie (`credentials: "include"`).
- **Silent Refresh:** On 401 response, `api-client.js` executes `POST /api/v1/auth/token/refresh` with `refreshToken` payload (native) or cookie (web), restoring session transparently.
