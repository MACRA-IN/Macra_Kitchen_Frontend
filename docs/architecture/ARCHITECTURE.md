# Macra Kitchen Architecture

## 1. System Overview

Macra Kitchen is a back-of-house operations console for Macra cloud kitchens and dark stores. It is built as a standalone Expo/React Native application targeted primarily at Desktop Web displays, tablets, and mobile devices used in kitchen environments.

```
+-------------------------------------------------------------------------+
|                                AppShell                                 |
|  - Auth State Subscriber (auth.service.js)                              |
|  - Active Module State (useState: activeModuleId)                       |
|  - Global Shell: Header (store selector, user pill) + Sidebar / Drawer  |
+-----------------------------------+-------------------------------------+
                                    |
            +-----------------------+-----------------------+
            |                                               |
            v                                               v
+-----------------------+                       +-----------------------+
|  Operational Screens  |                       |   Domain Services     |
|  (14 Core Screens)    |                       |   - HTTP Api Client   |
|  Local useState,      | ===(API calls)===>    |   - JWT Token Manager |
|  Forms, Filters, Modals|                      |   - Mock Interceptors |
+-----------------------+                       +-----------------------+
```

---

## 2. Navigation & Module Routing

The application intentionally avoids external routing libraries (such as React Navigation or Expo Router) to keep memory overhead minimal and ensure instant module toggling on low-spec kitchen displays:

- **State Container:** `src/components/layout/AppShell.js` maintains `activeModuleId` in local React state (defaulting to `"dashboard"`).
- **Module ID Set:**
  `dashboard`, `kitchens`, `inventory`, `stock-operations`, `stock-history`, `staff`, `suppliers`, `purchasing`, `recipes`, `prepared-components`, `kitchen-issues`, `sops-checklists`, `reports-alerts`.
- **Unknown Module Fallback:**
  When `activeModuleId` does not match any allowed module, `AppShell` falls back to `navigationModules[0]` (Dashboard for administrators, or the first allowed module for restricted roles). In addition, an effect synchronizes `activeModuleId` back to `navigationModules[0].id`.

---

## 3. Role-Based Access Control (RBAC) & Permissions

Module access is computed dynamically via `getNavigationModules(currentStaff)` in `src/services/dashboard.service.js`:

| Role                                | Permitted Modules                                                                                                                                                                          | Restricted Modules                                                                   |
| :---------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------- |
| `SUPER_ADMIN`, `ORGANIZATION_ADMIN` | All 13 modules                                                                                                                                                                             | None                                                                                 |
| `KITCHEN_MANAGER`, `MANAGER`        | `dashboard`, `inventory`, `stock-operations`, `stock-history`, `staff`, `suppliers`, `purchasing`, `recipes`, `prepared-components`, `kitchen-issues`, `sops-checklists`, `reports-alerts` | `kitchens` (Store admin)                                                             |
| `CHEF`                              | `dashboard`, `recipes`, `prepared-components`, `inventory`, `stock-operations`, `kitchen-issues`, `sops-checklists`                                                                        | `purchasing`, `staff`, `suppliers`, `kitchens`, `reports-alerts`, `stock-history`    |
| `INVENTORY_STAFF`, `KITCHEN_STAFF`  | `dashboard`, `inventory`, `stock-operations`, `stock-history`, `purchasing`, `kitchen-issues`, `sops-checklists`                                                                           | `recipes`, `prepared-components`, `staff`, `suppliers`, `kitchens`, `reports-alerts` |

### `effectivePermissions` Override

If a staff member has an `effectivePermissions` array on their profile:

- A grant matching `{ module: "*" }` or `{ module: "<moduleId>" }` dynamically enables that module regardless of their base role.

---

## 4. Networking & Authentication

- **Client:** `src/services/api-client.js` executes fetch requests with Authorization headers (`Bearer <token>`).
- **Silent Refresh:** On HTTP 401, a silent refresh is attempted via `refreshToken` stored in SecureStore / localStorage before replaying the original request.
- **Mock Mode:** When `EXPO_PUBLIC_MOCK_API=true`, requests are routed to `src/services/mock/mock-dispatch.js`.
