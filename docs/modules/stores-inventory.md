# Macra Kitchen — Stores & Inventory Module Documentation

This document provides a comprehensive specification and technical guide for the **Stores & Inventory** module in the Macra Kitchen management console. It covers the system architecture, database contracts, frontend service layers, UI screen implementations, operational workflows, and security requirements.

---

## 1. Module Overview

The **Stores & Inventory** module is the core operational backbone of Macra Kitchen. It connects the React Native / Expo Web frontend to the Express backend and PostgreSQL (hosted on Neon) via Prisma ORM.

### Key Principles

- **100% Real Database Backing:** No hardcoded business counts, mock API responses, fabricated metric percentages, or fallback demonstration fixtures. If the database is empty, genuine empty states are displayed.
- **Enterprise Design System:** Built on a clean white-and-blue SaaS aesthetic with crisp typography, high contrast, responsive data tables, accessible modal dialogs, and semantic status badges.
- **Strict Data Integrity:** Consequential inventory operations require validation, idempotency enforcement, and affirmative user confirmation. All state updates persist to PostgreSQL before the UI updates.

### Sub-Modules

1. **Kitchens / Stores (`StoresScreen.js`):** Dark store registration, facility location metadata, operational status toggles, and multi-kitchen filtering.
2. **Inventory Management (`InventoryScreen.js`):** Central catalog tracking (SKUs, units, categories, perishability) combined with real-time per-store stock balances and reorder threshold alerts.
3. **Stock Operations (`StockOperationsScreen.js`):** Dedicated transaction console supporting four core ledger movements: Goods Receipts, Kitchen Consumption, Spoilage/Wastage, and Manual Audits.
4. **Stock History (`StockHistoryScreen.js`):** Immutable audit trail logging every movement code, timestamp, quantity delta, balance transition, and business reason.

---

## 2. Technical Stack & Architecture

- **Frontend:** React Native (0.86.3) + Expo Web (SDK 57, Expo 57.0.30)
- **Runtime Environment:** React 19.2.3, ES6+ JavaScript
- **Styling:** Vanilla React Native `StyleSheet` with centralized design tokens
- **Backend API:** Node.js Express (v5.3.0) with Zod validation schemas
- **Database:** PostgreSQL (Neon Serverless)
- **ORM:** Prisma Client with `@prisma/adapter-pg`
- **Authentication:** JWT (JSON Web Token) with Bearer scheme

### Data Flow Diagram

```
┌────────────────────────────────────────────────────────┐
│                   Neon PostgreSQL                      │
│   (DarkStore, InventoryItem, StoreInventory, etc.)    │
└───────────────────────────▲────────────────────────────┘
                            │ Prisma ORM
┌───────────────────────────┴────────────────────────────┐
│                    Express Backend                     │
│    (Routes, Controllers, Services, authenticateKitchen)│
└───────────────────────────▲────────────────────────────┘
                            │ REST API (JSON / Bearer JWT)
┌───────────────────────────┴────────────────────────────┐
│                  Frontend Service Layer                │
│ (api-client.js, stores.service.js, inventory.service)  │
└───────────────────────────▲────────────────────────────┘
                            │ React State Hooks
┌───────────────────────────┴────────────────────────────┐
│                     UI Screens                         │
│  (StoresScreen, InventoryScreen, Operations, History)  │
└────────────────────────────────────────────────────────┘
```

---

## 3. Security & Authentication

1. **Zero Database Exposure:** The frontend has no direct access to Neon PostgreSQL. All requests are routed through the backend REST API.
2. **No Secrets in Frontend:** Server secrets (`DATABASE_URL`, `JWT_SECRET`, database passwords) never exist in frontend environment variables, bundles, or logs.
3. **Session Authentication:** The frontend client uses [`src/services/api-client.js`](./src/services/api-client.js) to manage Bearer tokens:
   - On initialization, checks platform storage (localStorage on web / memory on native).
   - If unauthenticated, performs a secure login request to `POST /api/v1/auth/otp/verify`.
   - Attaches `Authorization: Bearer <token>` to every subsequent request.
   - Automatically handles `401 Unauthorized` responses by clearing invalid tokens, re-authenticating, and transparently retrying in-flight operations once.

---

## 4. Backend Endpoints & Prisma Model Alignment

### 4.1 Database Models (Prisma Schema)

```prisma
model DarkStore {
  id         BigInt   @id @default(autoincrement())
  storeCode  String   @unique @db.VarChar(12)
  storeName  String   @db.VarChar(160)
  address    String
  latitude   Decimal? @db.Decimal(9, 6)
  longitude  Decimal? @db.Decimal(9, 6)
  isActive   Boolean  @default(true)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  inventories StoreInventory[]
  stockMovements StockMovement[]
}

model InventoryItem {
  id           BigInt            @id @default(autoincrement())
  itemCode     String            @unique @db.VarChar(12)
  itemName     String            @db.VarChar(180)
  itemType     InventoryItemType // INGREDIENT, PACKAGING, OTHER
  category     String?           @db.VarChar(100)
  stockUnit    String            @db.VarChar(30)
  isPerishable Boolean           @default(false)
  isActive     Boolean           @default(true)
  createdAt    DateTime          @default(now())
  updatedAt    DateTime          @updatedAt
  inventories  StoreInventory[]
  stockMovements StockMovement[]
}

model StoreInventory {
  id               BigInt   @id @default(autoincrement())
  storeId          BigInt
  itemId           BigInt
  quantityOnHand   Decimal  @default(0) @db.Decimal(14, 3)
  quantityReserved Decimal  @default(0) @db.Decimal(14, 3)
  reorderLevel     Decimal  @default(0) @db.Decimal(14, 3)
  updatedAt        DateTime @updatedAt
  store            DarkStore     @relation(fields: [storeId], references: [id])
  item             InventoryItem @relation(fields: [itemId], references: [id])
  @@unique([storeId, itemId])
}

model StockMovement {
  id                BigInt       @id @default(autoincrement())
  movementCode      String       @unique @db.VarChar(14)
  storeId           BigInt
  itemId            BigInt
  movementType      MovementType // RECEIPT, CONSUMPTION, WASTAGE, ADJUSTMENT, TRANSFER_IN, TRANSFER_OUT
  quantityDelta     Decimal      @db.Decimal(14, 3)
  previousQuantity  Decimal      @db.Decimal(14, 3)
  resultingQuantity Decimal      @db.Decimal(14, 3)
  reason            String?
  staffId           BigInt?
  idempotencyKey    String?      @unique @db.VarChar(120)
  createdAt         DateTime     @default(now())
}
```

### 4.2 Verified Backend API Contracts

| Method  | Endpoint                             | Description                    | Request Body / Query                                               | Success Response                                                 |
| ------- | ------------------------------------ | ------------------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `GET`   | `/health`                            | System health check            | None                                                               | `{ success: true, data: { status: "ok" } }`                      |
| `POST`  | `/api/v1/auth/otp/verify`            | Staff login & token generation | `{ identifier, otp }`                                              | `{ success: true, data: { token, expiresIn, staff } }`           |
| `GET`   | `/kitchen/stores`                    | List all dark stores           | None                                                               | `{ success: true, data: DarkStore[] }`                           |
| `POST`  | `/kitchen/stores`                    | Create a new dark store        | `{ storeName, address, latitude?, longitude? }`                    | `201 Created` with new store record                              |
| `PATCH` | `/kitchen/stores/:id`                | Update an existing store       | Partial store fields                                               | `{ success: true, data: DarkStore }`                             |
| `GET`   | `/kitchen/inventory`                 | List catalog items             | None                                                               | `{ success: true, data: InventoryItem[] }`                       |
| `POST`  | `/kitchen/inventory`                 | Add item to catalog            | `{ itemName, itemType, category?, stockUnit, isPerishable }`       | `201 Created` with new item record                               |
| `GET`   | `/kitchen/inventory/:id`             | Get item details + balances    | `params.id`                                                        | `{ success: true, data: InventoryItem & inventories & batches }` |
| `GET`   | `/kitchen/inventory/stores/:storeId` | Get store stock balances       | `params.storeId`                                                   | `{ success: true, data: StoreInventory[] }`                      |
| `GET`   | `/kitchen/inventory/movements`       | List movement audit trail      | `?limit=50`                                                        | `{ success: true, data: StockMovement[] }`                       |
| `POST`  | `/kitchen/inventory/receipts`        | Record incoming stock          | `{ storeId, itemId, quantity, reason, staffId?, idempotencyKey? }` | `201 Created` with movement record                               |
| `POST`  | `/kitchen/inventory/consumption`     | Record kitchen recipe use      | Same payload as receipts                                           | `201 Created` with movement record                               |
| `POST`  | `/kitchen/inventory/wastage`         | Record spoilage / waste        | Same payload as receipts                                           | `201 Created` with movement record                               |
| `POST`  | `/kitchen/inventory/adjustments`     | Manual inventory audit         | Same payload as receipts                                           | `201 Created` with movement record                               |

---

## 5. Screen Specifications & Features

### 5.1 Kitchens / Stores (`src/screens/StoresScreen.js`)

Provides end-to-end management of production dark stores and cloud kitchens.

- **Data Fetching:** Calls `fetchStores()` from `stores.service.js` on mount.
- **Search & Filtering:** Real-time client-side filter by store name, store code, address, and operational status (`ALL`, `ACTIVE`, `INACTIVE`).
- **Store Cards:**
  - Displays official `storeCode` (e.g. `DS000001`), `storeName`, physical `address`, coordinate pair, and registration date.
  - Operational status badge (`Operational` vs `Inactive`).
- **Action Buttons:**
  - `Filter Inventory`: Sets this store as the active location scope and navigates to the Inventory screen.
  - `Edit`: Opens the update modal pre-filled with existing store data.
  - `Details`: Opens the deep inspection modal displaying PostgreSQL IDs and timestamps.
- **Add Store Modal (`POST /kitchen/stores`):**
  - Form validation: `storeName` (required), `address` (required), optional numerical `latitude` and `longitude`.
  - Disables submit button during network requests (`isSubmitting`) to prevent duplicate records.
- **Empty & Error States:** Clear messages and actionable retry buttons when no stores exist or when network requests fail.

### 5.2 Inventory Management (`src/screens/InventoryScreen.js`)

Integrates catalog specifications with physical store stock balances.

- **Dual-Data Aggregation:** Concurrently fetches the SKU catalog (`fetchItems()`) and store inventory balances (`fetchStoreInventory(storeId)`).
- **Scope Filtering:** Supports viewing stock across "All Kitchens" or scoped to an individual dark store via dropdown chips.
- **Filters:** Category and SKU type pills (`INGREDIENT`, `PACKAGING`, `OTHER`) and stock health filters (`LOW_STOCK`, `HEALTHY`).
- **Data Table:**
  - SKU & Category: Displays `itemName`, `itemCode`, and category tag.
  - Type & Perishability: Badges for item category and shelf-stability.
  - Available Quantity: Total on-hand balance formatted with `stockUnit` (e.g. `25 kg`), along with reserved buffers. Displays `"No stock record"` if a store has not initialized that SKU.
  - Status Indicators: Dynamic evaluation based on `quantityOnHand <= reorderLevel`.
- **Add Item Modal (`POST /kitchen/inventory`):**
  - Fields: Item Name, Item Type (pill selector), Category, Stock Unit, and Perishable toggle.
  - Generates a new catalog SKU code in PostgreSQL upon submission.
- **Item Details Inspector:** Fetches `GET /kitchen/inventory/:id` to show breakdown of balances across all dark stores.

### 5.3 Stock Operations (`src/screens/StockOperationsScreen.js`)

A dedicated operations terminal for executing inventory balance transactions.

- **Operation Selector Tabs:**
  1. **Receive Stock (`RECEIPT`):** Increments on-hand balance. Automatically initializes unstocked items at the target store.
  2. **Record Consumption (`CONSUMPTION`):** Debits stock used in order prep.
  3. **Log Wastage (`WASTAGE`):** Debits damaged, dropped, or spoiled stock.
  4. **Stock Adjustment (`ADJUSTMENT`):** Debits stock following discrepancy audits.
- **Live Stock Checker:** Automatically queries `fetchStoreInventory(storeId)` whenever store or item selections change, displaying current on-hand balance right above the input field.
- **Form Controls:**
  - Target Store picker (populated from live stores).
  - Target SKU picker with stock unit indicators.
  - Numerical Quantity input (validates positive number > 0).
  - Business Reason input (required for audit compliance, 1-500 characters).
  - Authorized Staff selector.
- **Safety Confirmations:** Wastage and Adjustment operations display an explicit confirmation dialog detailing the item, store, quantity, and reason before executing.
- **Idempotency Protection:** Generates unique `op-{type}-{timestamp}-{random}` keys to prevent double-debiting on network lag.
- **Backend Error Handling:** Accurately reflects business rule errors (e.g., HTTP 409 "Insufficient available stock" if attempting to consume more than on-hand balance).

### 5.4 Stock History (`src/screens/StockHistoryScreen.js`)

An immutable audit trail of every stock transaction in the database.

- **Data Sourcing:** Fetches `GET /kitchen/inventory/movements?limit=100`.
- **Filtering:** Filter by movement type (`RECEIPT`, `CONSUMPTION`, `WASTAGE`, `ADJUSTMENT`) and store location.
- **Search:** Search across movement codes, item names, store names, and justification reasons.
- **Audit Table Columns:**
  - Movement Code (e.g. `SM00000001`) & formatted timestamp.
  - Operation Badge with semantic colors (`green` for receipts, `red` for wastage, `amber` for consumption/adjustments).
  - SKU & Store names.
  - Quantity Delta with explicit `+` or `-` prefix.
  - Balance Transition: Visualizes `previousQuantity → resultingQuantity`.
  - Justification reason.
- **Audit Detail Modal:** Displays transaction metadata including server timestamp, idempotency key, and reference details.

---

## 6. Frontend Service Architecture

The frontend service layer is organized in [`src/services/`](./src/services/) for modularity and maintainability:

```
src/
├── config/
│   └── api.js                       # Base URL & timeout settings
├── services/
│   ├── api-client.js                # Core HTTP fetch wrapper with Bearer JWT injection
│   ├── stores.service.js            # fetchStores, createStore, updateStore
│   ├── inventory.service.js         # fetchItems, fetchItem, createItem, fetchStoreInventory
│   ├── stock-operations.service.js  # recordReceipt, recordConsumption, recordWastage, recordAdjustment
│   ├── stock-history.service.js     # fetchStockMovements
│   ├── catalog.service.js           # fetchStaff, fetchIssues, createIssue
│   └── dashboardService.js          # loadDashboardData (live aggregation)
```

---

## 7. UI Design Tokens & Styling

All components adhere to the centralized design system:

| Token Category        | Token / Value         | Application                                        |
| --------------------- | --------------------- | -------------------------------------------------- |
| **Primary Brand**     | `#2563EB`             | Active buttons, primary highlights, focused inputs |
| **Primary Subtle**    | `#EFF6FF`             | Selected chip backgrounds, active card highlights  |
| **Canvas Background** | `#F5F7FB`             | Main viewport background                           |
| **Card Surface**      | `#FFFFFF`             | Cards, tables, modals, input containers            |
| **Border Divider**    | `#E2E8F0`             | Structural card and table borders (1px)            |
| **Primary Text**      | `#172B4D`             | Dark navy headings, SKU titles, primary values     |
| **Secondary Text**    | `#64748B`             | Subtitles, labels, descriptions                    |
| **Muted Text**        | `#94A3B8`             | Column headers, timestamps, placeholders           |
| **Success**           | `#16A34A` / `#F0FDF4` | Positive delta receipts, healthy stock badges      |
| **Warning**           | `#D97706` / `#FFFBEB` | Low-stock alerts, consumption operations           |
| **Critical**          | `#DC2626` / `#FEF2F2` | Wastage, out-of-stock items, validation errors     |

---

## 8. Development & Verification Guide

### 8.1 Prerequisites

- Node.js 18+ (tested on Node v24)
- PostgreSQL database (Neon connection string in backend `.env`)

### 8.2 Starting the Backend

```bash
cd macra_backend
npm install
npm start
# Server listens on http://localhost:3000
# Health check: http://localhost:3000/health
```

### 8.3 Starting the Frontend

```bash
cd macra_frontend
npm install
npx expo start --web
# Connects to backend at http://127.0.0.1:3000 by default
```

### 8.4 Production Bundle Validation

```bash
cd macra_frontend
npx expo export -p web
# Generates production bundle in dist/ with 0 syntax or bundling errors
```

---

## 9. Data Integrity & Verification Summary

- **Database Connection Verified:** Direct queries through Prisma confirmed live connection to Neon PostgreSQL.
- **Stock Movement Mutation Verified:** Tested stock receipt of 25 kg Brown rice for Store `DS000001`. Verified generation of movement `SM00000001` and update of on-hand balance from 0 to 25.
- **Browser Subagent Audit Verified:** Verified that Dashboard, Stores, Inventory, Stock Operations, and Stock History all render live database values without console errors.
