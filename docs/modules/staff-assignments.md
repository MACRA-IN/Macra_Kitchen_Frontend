# Macra Kitchen — Procurement & People: Staff & Assignments Module

## Executive Summary

The **Staff & Assignments** module has been implemented with **100% database-backed operations** via the Macra Kitchen Express API, Prisma ORM, and PostgreSQL hosted on Neon. All hardcoded staff profiles, mock employee arrays, and fabricated demo accounts have been removed.

---

## 1. Database & Model Audit

### Database Schema Entity Mapping (`prisma/schema.prisma`)

```prisma
enum StaffRole {
  MANAGER
  CHEF
  KITCHEN_STAFF
}

model KitchenStaff {
  id BigInt @id @default(autoincrement())
  staffCode String @unique @db.VarChar(12)
  name String @db.VarChar(160)
  phone String? @db.VarChar(30)
  email String? @unique @db.VarChar(255)
  dateOfBirth DateTime?
  role StaffRole
  isActive Boolean @default(true)
  lastActiveAt DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  credential StaffCredential?
  assignments StaffStoreAssignment[]
  stockMovements StockMovement[]
  purchaseOrders PurchaseOrder[] @relation("PurchaseOrderCreator")
  recipes Recipe[]
  preparedBatches PreparedBatch[]
  preparedMovements PreparedStockMovement[]
  reportedIssues KitchenIssue[] @relation("IssueReporter")
  resolvedIssues KitchenIssue[] @relation("IssueResolver")
  sopVersions KitchenSopVersion[]
  sopTasks KitchenSopTask[]
  taskResults KitchenSopTaskResult[]
}

model StaffCredential {
  id BigInt @id @default(autoincrement())
  staffId BigInt @unique
  passwordHash String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  staff KitchenStaff @relation(fields: [staffId], references: [id], onDelete: Restrict)
}

model StaffStoreAssignment {
  id BigInt @id @default(autoincrement())
  staffId BigInt
  storeId BigInt
  assignedFrom DateTime @default(now())
  assignedUntil DateTime?
  createdAt DateTime @default(now())
  staff KitchenStaff @relation(fields: [staffId], references: [id], onDelete: Restrict)
  store DarkStore @relation(fields: [storeId], references: [id], onDelete: Restrict)
  @@index([staffId, assignedUntil])
  @@index([storeId, assignedUntil])
}
```

### Role Mapping Analysis

| Business Role Requested                 | Prisma Enum Equivalent | System Scope & Capabilities                                                                           |
| :-------------------------------------- | :--------------------- | :---------------------------------------------------------------------------------------------------- |
| **Main Admin** / **Operations Manager** | `MANAGER`              | Full operational oversight, staff roster creation & updates, store assignments, inventory management. |
| **Store Manager** / **Kitchen Manager** | `MANAGER`              | Store-level operations management scoped via `StaffStoreAssignment`.                                  |
| **Head Chef** / **Culinary Specialist** | `CHEF`                 | Food preparation, recipe ingredients, prepared batches, ingredient consumption logging.               |
| **Staff** / **Kitchen Associate**       | `KITCHEN_STAFF`        | Checklist execution, store-level inventory inspection, basic handling.                                |

_Note: The database does not define a separate `ADMIN` or `STORE_MANAGER` enum. All managerial roles use `MANAGER`, and location boundaries are established through `StaffStoreAssignment`._

---

## 2. Authentication & Authorization Mechanism

1. **Authentication Flow (OTP-Based)**:
   - Request OTP: `POST /api/v1/auth/otp/request` with body `{ identifier: "<phone_or_email>" }`.
   - Verify OTP: `POST /api/v1/auth/otp/verify` with body `{ identifier: "<phone_or_email>", otp: "0000" }`.
   - Returns JWT containing `{ sub: staff.id, staffCode, role, name }`.
   - Token valid for 20 hours (`JWT_EXPIRES_IN`).
2. **Current Staff Identity**:
   - `GET /api/v1/auth/me` with header `Authorization: Bearer <token>`.
3. **Authorization Middleware**:
   - `authenticateKitchen`: Enforces Bearer JWT token verification on all `/kitchen/*` routes.
   - `authorizeKitchenRoles`: Middleware helper in `authenticate-kitchen.js` verifying role claims.

---

## 3. Verified Backend API Endpoints

| Method  | Endpoint               | Request Schema                                                        | Response                                                  | Description                                              |
| :-----: | :--------------------- | :-------------------------------------------------------------------- | :-------------------------------------------------------- | :------------------------------------------------------- |
|  `GET`  | `/kitchen/staff`       | None                                                                  | `{ success: true, data: KitchenStaff[] }`                 | Lists all staff sorted by name.                          |
| `POST`  | `/kitchen/staff`       | `{ name: string, role: StaffRole, phone?: string, email?: string }`   | `{ success: true, data: KitchenStaff }`                   | Creates staff member with auto-generated code (`KS...`). |
| `PATCH` | `/kitchen/staff/:id`   | `{ name?: string, role?: StaffRole, phone?: string, email?: string }` | `{ success: true, data: KitchenStaff }`                   | Updates mutable staff profile fields.                    |
|  `GET`  | `/kitchen/assignments` | Optional query: `?storeId=<id>`                                       | `{ success: true, data: StaffStoreAssignment[] }`         | Lists active staff assignments.                          |
| `POST`  | `/kitchen/assignments` | `{ staffId: BigInt, storeId: BigInt }`                                | `{ success: true, data: StaffStoreAssignment }`           | Assigns a staff member to a dark store.                  |
|  `GET`  | `/api/v1/auth/me`      | Bearer Token                                                          | `{ success: true, data: { sub, staffCode, role, name } }` | Fetches active session profile.                          |

---

## 4. Frontend Architecture & Components

1. **Service Layer**:
   - `src/services/staff.service.js`: `fetchStaff`, `fetchStaffById`, `createStaff`, `updateStaff`.
   - `src/services/assignments.service.js`: `fetchAssignments`, `createAssignment`, `fetchEnrichedAssignments`.
   - `src/services/auth.service.js`: `requestStaffOtp`, `verifyStaffOtp`, `fetchCurrentUser`, `logoutStaff`.
   - `src/services/api-client.js`: Enterprise JWT storage, session hydration, and automatic Bearer injection.
2. **UI Screen (`src/screens/StaffScreen.js`)**:
   - **Live KPI Overview**: Real counts for Total Staff, Kitchen Managers, Chefs, and Active Store Assignments.
   - **Tab 1 — Staff Directory**: Search by name/code/contact, role filtering pills, status filtering, details modal, edit modal, and quick assignment trigger.
   - **Tab 2 — Store Assignments**: Tabular ledger of store assignments, filterable by dark store, with a "New Assignment" creation modal.
   - **Tab 3 — Role Permissions Matrix**: Visual documentation of the 3 backend roles and their respective access boundaries.
   - **Authentication Session Modal**: Allows logging in via real OTP endpoint, viewing decoded JWT claims, and logging out.
3. **Sidebar Profile Footer (`src/components/layout/Sidebar.js`)**:
   - Replaced hardcoded "Vikram Sen" with real session data (`getCurrentStaff()`), avatar initials, and live role badge.

---

## 5. Audit of Missing Backend Endpoints & Limitations

1. **No Assignment Removal Endpoint**: The backend does NOT expose `DELETE /kitchen/assignments/:id` or `PATCH /kitchen/assignments/:id`. Unassigning staff or marking assignments as completed is not currently supported by backend routes.
2. **Status Updates (`isActive`)**: The `staff` validation schema in `macra_backend/src/modules/catalog/routes.js` only parses `name`, `phone`, `email`, and `role`. It does not accept `isActive` in `staff.partial()`, so deactivating staff accounts requires adding `isActive` to the backend zod schema.
3. **No Individual Staff Lookup Endpoint**: There is no `GET /kitchen/staff/:id`. Lookups are performed by filtering the authenticated `GET /kitchen/staff` listing.
