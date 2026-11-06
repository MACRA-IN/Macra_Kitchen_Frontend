# Macra Kitchen — Kitchen Production Module Documentation

This document provides a comprehensive specification and technical guide for the **Kitchen Production** module in the Macra Kitchen management console. It covers the system architecture, database contracts, backend API layers, frontend service integrations, UI screen implementations, operational workflows, and the data flow between all system tiers.

---

## 1. Module Overview

The **Kitchen Production** module governs the end-to-end lifecycle of food preparation within Macra Kitchen — from standardized recipe formulation and Bill of Materials (BOM) management through prepared component cataloging, live batch production tracking, consumption recording, and spoilage audit trails.

### Key Principles

- **100% Real Database Backing:** No hardcoded recipes, mock batches, fabricated cost figures, or fallback demonstration fixtures. If the database is empty, genuine empty states are displayed.
- **Enterprise Design System:** Built on the same clean white-and-blue SaaS aesthetic as all other Macra Kitchen modules, with crisp typography, high contrast, responsive data tables, accessible modal dialogs, and semantic status badges.
- **Atomic Transactions:** All production operations that mutate inventory (batch creation with ingredient consumption, batch usage, wastage) execute within Prisma interactive transactions (`prisma.$transaction`). If any step fails, the entire operation rolls back.
- **Immutable Audit Ledger:** Every production stock movement is recorded as an immutable `PreparedStockMovement` record with timestamp, quantity delta, balance transition, and staff attribution.

### Sub-Modules

1. **Recipes (`RecipesScreen.js`):** Standardized recipe formulation, Bill of Materials (BOM) ingredient mapping, version control per product, preparation instructions (SOPs), yield and costing estimates, and active/draft status management.
2. **Prepared Components (`PreparedComponentsScreen.js`):** Master component catalog (sauces, doughs, bases), live production batch tracking with shelf-life monitoring, batch consumption recording during kitchen service, and spoilage/wastage audit logging.

---

## 2. Technical Stack & Architecture

- **Frontend:** React Native (0.86.3) + Expo Web (SDK 57, Expo 57.0.30)
- **Runtime Environment:** React 19.2.3, ES6+ JavaScript
- **Styling:** Vanilla React Native `StyleSheet` with centralized design tokens ([`src/theme/colors.js`](./src/theme/colors.js))
- **Backend API:** Node.js Express (v5.3.0) with Zod validation schemas
- **Database:** PostgreSQL (Neon Serverless)
- **ORM:** Prisma Client with `@prisma/adapter-pg`
- **Authentication:** JWT (JSON Web Token) with Bearer scheme via [`authenticateKitchen`](../Macra_Backend/src/middlewares/authenticate-kitchen.js) middleware
- **Authorization:** Role-based access via [`authorizeKitchenRoles`](../Macra_Backend/src/middlewares/authenticate-kitchen.js) middleware

### Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                       Neon PostgreSQL                               │
│  (Product, Recipe, RecipeIngredient, PreparedComponent,             │
│   PreparedBatch, PreparedStockMovement, StoreInventory,             │
│   StockMovement, DarkStore, InventoryItem, KitchenStaff)            │
└──────────────────────────────▲──────────────────────────────────────┘
                               │ Prisma ORM
┌──────────────────────────────┴──────────────────────────────────────┐
│                       Express Backend                               │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │ Modules:                                                      │  │
│  │   src/modules/recipes/service.js    → Recipe CRUD + BOM       │  │
│  │   src/modules/recipes/routes.js     → Zod validation + auth   │  │
│  │   src/modules/production/service.js → Batches + Movements     │  │
│  │   src/modules/production/routes.js  → Zod validation + auth   │  │
│  │ Controllers:                                                  │  │
│  │   src/controllers/kitchen/recipes.controller.js               │  │
│  │   src/controllers/kitchen/production.controller.js            │  │
│  └───────────────────────────────────────────────────────────────┘  │
│  Route Mounts (src/app.js):                                        │
│    /kitchen/recipes             → authenticateKitchen → recipeRoutes│
│    /kitchen/prepared-components → authenticateKitchen → compRoutes  │
│    /kitchen/prepared-batches    → authenticateKitchen → batchRoutes │
│    /kitchen/production          → authenticateKitchen → prodRoutes  │
└──────────────────────────────▲──────────────────────────────────────┘
                               │ REST API (JSON / Bearer JWT)
┌──────────────────────────────┴──────────────────────────────────────┐
│                    Frontend Service Layer                            │
│  src/services/api-client.js             → Core HTTP + JWT injection │
│  src/services/recipes.service.js        → fetchRecipes, createRecipe│
│  src/services/prepared-components.service.js → fetchComponents, etc │
└──────────────────────────────▲──────────────────────────────────────┘
                               │ React State Hooks
┌──────────────────────────────┴──────────────────────────────────────┐
│                        UI Screens                                   │
│  src/screens/RecipesScreen.js            → Recipe management UI     │
│  src/screens/PreparedComponentsScreen.js → Batches & components UI  │
└─────────────────────────────────────────────────────────────────────┘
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
4. **Role-Based Authorization:** Kitchen Production endpoints enforce role checks:

| Operation                     | `MANAGER`  |   `CHEF`   | `KITCHEN_STAFF` |
| :---------------------------- | :--------: | :--------: | :-------------: |
| View Recipes & BOM            | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |
| Formulate / Create Recipes    | ✅ Allowed | ✅ Allowed | ❌ Denied (403) |
| Activate / Deactivate Recipes | ✅ Allowed | ✅ Allowed | ❌ Denied (403) |
| Create Master Components      | ✅ Allowed | ✅ Allowed | ❌ Denied (403) |
| View Prepared Batches         | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |
| Start Preparation Batch       | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |
| Record Batch Consumption      | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |
| Log Batch Wastage / Spoilage  | ✅ Allowed | ✅ Allowed | ❌ Denied (403) |

---

## 4. Database Schema & Prisma Models

### 4.1 Enums

```prisma
enum BatchStatus {
  ACTIVE
  EXPIRED
  DEPLETED
  QUARANTINED
}

enum PreparedMovementType {
  PREPARATION
  CONSUMPTION
  WASTAGE
  ADJUSTMENT
}
```

### 4.2 Core Models

#### `Product` — Master Dish/Product Identity

```prisma
model Product {
  id          BigInt   @id
  productCode String   @unique
  name        String
  recipes     Recipe[]
}
```

- Auto-generated code format: `PR000001`
- Created automatically when a new recipe specifies `productName` instead of `productId`.

#### `Recipe` — Standardized Recipe Formulation

```prisma
model Recipe {
  id                       BigInt             @id @default(autoincrement())
  recipeCode               String             @unique @db.VarChar(12)
  productId                BigInt
  versionNumber            Int
  portionSize              Decimal?           @db.Decimal(12, 3)
  preparationInstructions  String?
  preparationTimeMinutes   Int?
  estimatedFoodCost        Decimal?           @db.Decimal(12, 2)
  isActive                 Boolean            @default(false)
  finalizedAt              DateTime?
  createdByStaffId         BigInt
  createdAt                DateTime           @default(now())
  product                  Product            @relation(...)
  createdBy                KitchenStaff       @relation(...)
  ingredients              RecipeIngredient[]
  @@unique([productId, versionNumber])
  @@index([productId, isActive])
}
```

- Code format: `RC000001`
- **Version Control:** Compound unique index on `(productId, versionNumber)`. Each product can have multiple recipe versions; only one can be `isActive = true` at a time.
- **Auto-deactivation:** Activating a new version automatically deactivates all prior versions of the same product within a transaction.

#### `RecipeIngredient` — Bill of Materials (BOM) Join Model

```prisma
model RecipeIngredient {
  id               BigInt        @id @default(autoincrement())
  recipeId         BigInt
  itemId           BigInt
  quantityRequired Decimal?      @db.Decimal(14, 3)
  unit             String        @db.VarChar(30)
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt
  recipe           Recipe        @relation(...)
  item             InventoryItem @relation(...)
  @@unique([recipeId, itemId])
}
```

- Maps recipes to raw `InventoryItem` catalog entries.
- Prevents duplicate ingredient mapping via compound unique constraint.

#### `PreparedComponent` — Master Prepared Item Catalog

```prisma
model PreparedComponent {
  id            BigInt                   @id @default(autoincrement())
  componentCode String                  @unique @db.VarChar(12)
  componentName String                  @db.VarChar(180)
  stockUnit     String                  @db.VarChar(30)
  isActive      Boolean                 @default(true)
  createdAt     DateTime                @default(now())
  updatedAt     DateTime                @updatedAt
  batches       PreparedBatch[]
  movements     PreparedStockMovement[]
}
```

- Code format: `PC000001`
- Examples: Sauces, doughs, marinades, prepped fillings, bases.

#### `PreparedBatch` — Physical Production Batch

```prisma
model PreparedBatch {
  id                BigInt               @id @default(autoincrement())
  batchCode         String               @unique @db.VarChar(14)
  componentId       BigInt
  storeId           BigInt
  quantityPrepared  Decimal              @db.Decimal(14, 3)
  quantityRemaining Decimal              @db.Decimal(14, 3)
  preparedByStaffId BigInt
  preparedAt        DateTime             @default(now())
  useByAt           DateTime?
  batchStatus       BatchStatus          @default(ACTIVE)
  createdAt         DateTime             @default(now())
  updatedAt         DateTime             @updatedAt
  component         PreparedComponent    @relation(...)
  store             DarkStore            @relation(...)
  preparedBy        KitchenStaff         @relation(...)
  movements         PreparedStockMovement[]
  @@index([storeId, componentId, batchStatus, useByAt])
}
```

- Code format: `PB000001`
- **Lifecycle States:** `ACTIVE` → `DEPLETED` (when `quantityRemaining` reaches 0) or `EXPIRED` / `QUARANTINED` (manual status changes).
- Tracks both initial yield (`quantityPrepared`) and live remaining stock (`quantityRemaining`).

#### `PreparedStockMovement` — Immutable Production Audit Ledger

```prisma
model PreparedStockMovement {
  id                BigInt               @id @default(autoincrement())
  movementCode      String               @unique @db.VarChar(14)
  batchId           BigInt
  componentId       BigInt
  movementType      PreparedMovementType
  quantityDelta     Decimal              @db.Decimal(14, 3)
  previousQuantity  Decimal              @db.Decimal(14, 3)
  resultingQuantity Decimal              @db.Decimal(14, 3)
  staffId           BigInt?
  reason            String?
  createdAt         DateTime             @default(now())
  batch             PreparedBatch        @relation(...)
  component         PreparedComponent    @relation(...)
  staff             KitchenStaff?        @relation(...)
  @@index([batchId, createdAt])
}
```

- Code format: `PM000001`
- **Movement Types:** `PREPARATION` (batch creation), `CONSUMPTION` (kitchen service usage), `WASTAGE` (spoilage/rejection), `ADJUSTMENT` (manual corrections).
- Records full balance transition: `previousQuantity → resultingQuantity`.

### 4.3 Entity Relationship Summary

```
Product ──1:N──> Recipe ──1:N──> RecipeIngredient ──N:1──> InventoryItem
                    │
                    └──── createdBy ──> KitchenStaff

PreparedComponent ──1:N──> PreparedBatch ──1:N──> PreparedStockMovement
                              │                         │
                              ├── store ──> DarkStore    └── staff ──> KitchenStaff
                              └── preparedBy ──> KitchenStaff
```

---

## 5. Backend API Endpoints

All Kitchen Production endpoints are protected by `authenticateKitchen` middleware (Bearer JWT). Request/response payloads use `BigInt`-safe JSON serialization.

### 5.1 Recipes API (`/kitchen/recipes`)

| Method  | Endpoint                      | Auth Roles        | Description                                                                            |
| :------ | :---------------------------- | :---------------- | :------------------------------------------------------------------------------------- |
| `GET`   | `/kitchen/recipes`            | All Kitchen Roles | List recipes with `?search`, `?status` (ACTIVE/DRAFT/ALL), `?limit`, `?offset`         |
| `GET`   | `/kitchen/recipes/:id`        | All Kitchen Roles | Get full recipe details including BOM ingredients, author, and product version history |
| `POST`  | `/kitchen/recipes`            | `MANAGER`, `CHEF` | Create new recipe formulation with ingredients BOM                                     |
| `PATCH` | `/kitchen/recipes/:id/status` | `MANAGER`, `CHEF` | Toggle recipe active/draft status                                                      |

**Create Recipe Request Schema (Zod):**

```javascript
{
  productId: z.coerce.bigint().optional(),       // Existing product reference
  productName: z.string().trim().min(1).optional(), // Auto-create product if no productId
  portionSize: z.coerce.number().positive().default(1),
  preparationInstructions: z.string().trim().optional(),
  preparationTimeMinutes: z.coerce.number().int().nonnegative().optional(),
  estimatedFoodCost: z.coerce.number().nonnegative().optional(),
  isActive: z.boolean().default(true),
  ingredients: z.array({
    itemId: z.coerce.bigint(),
    quantityRequired: z.coerce.number().positive(),
    unit: z.string().trim().min(1).max(30)
  }).default([])
}
```

**List Recipes Response:**

```json
{
  "total": 5,
  "recipes": [
    {
      "id": "1",
      "recipeCode": "RC000001",
      "versionNumber": 1,
      "portionSize": "4.000",
      "preparationTimeMinutes": 45,
      "estimatedFoodCost": "120.00",
      "isActive": true,
      "product": { "id": "1", "productCode": "PR000001", "name": "Butter Chicken" },
      "createdBy": { "id": "1", "staffCode": "KS000001", "name": "Chef Rajan", "role": "CHEF" },
      "ingredients": [
        {
          "id": "1",
          "quantityRequired": "0.500",
          "unit": "kg",
          "item": {
            "id": "1",
            "itemCode": "IT000001",
            "itemName": "Chicken Breast",
            "stockUnit": "kg"
          }
        }
      ]
    }
  ]
}
```

### 5.2 Prepared Components API (`/kitchen/prepared-components`)

| Method | Endpoint                           | Auth Roles        | Description                                                               |
| :----- | :--------------------------------- | :---------------- | :------------------------------------------------------------------------ |
| `GET`  | `/kitchen/prepared-components`     | All Kitchen Roles | List master components with active batch counts and total remaining stock |
| `GET`  | `/kitchen/prepared-components/:id` | All Kitchen Roles | Get single component with full batch history and movement ledger          |
| `POST` | `/kitchen/prepared-components`     | `MANAGER`, `CHEF` | Create master prepared component                                          |

**Create Component Request Schema (Zod):**

```javascript
{
  componentName: z.string().trim().min(1).max(180),
  stockUnit: z.string().trim().min(1).max(30),
  isActive: z.boolean().default(true)
}
```

### 5.3 Production Batches API (`/kitchen/prepared-batches`)

| Method | Endpoint                                | Auth Roles                         | Description                                                                  |
| :----- | :-------------------------------------- | :--------------------------------- | :--------------------------------------------------------------------------- |
| `GET`  | `/kitchen/prepared-batches`             | All Kitchen Roles                  | List batches with `?storeId`, `?componentId`, `?status`, `?limit`, `?offset` |
| `POST` | `/kitchen/prepared-batches`             | `MANAGER`, `CHEF`, `KITCHEN_STAFF` | Create production batch (optional atomic ingredient consumption)             |
| `POST` | `/kitchen/prepared-batches/:id/consume` | `MANAGER`, `CHEF`, `KITCHEN_STAFF` | Record batch usage in kitchen service                                        |
| `POST` | `/kitchen/prepared-batches/:id/waste`   | `MANAGER`, `CHEF`                  | Log batch spoilage/wastage                                                   |

**Create Batch Request Schema (Zod):**

```javascript
{
  componentId: z.coerce.bigint(),
  storeId: z.coerce.bigint(),
  quantityPrepared: z.coerce.number().positive(),
  useByAt: z.string().datetime().optional().nullable(),
  recipeId: z.coerce.bigint().optional(),
  consumeIngredients: z.boolean().default(false)
}
```

**Batch Usage / Wastage Request Schema (Zod):**

```javascript
{
  quantity: z.coerce.number().positive(),
  reason: z.string().trim().max(500).optional()
}
```

---

## 6. Operational Workflows & Transaction Behavior

### 6.1 Recipe Creation Workflow

```
User fills form → POST /kitchen/recipes
  │
  ├── 1. Resolve Product
  │     ├── productId provided → Verify product exists in DB
  │     └── productName provided → Auto-create Product with code PR000001
  │
  ├── 2. Auto-increment Version Number
  │     └── Query latest versionNumber for this product, increment by 1
  │
  ├── 3. Validate BOM Ingredients
  │     └── Verify all itemId references exist as active InventoryItem records
  │
  ├── 4. Version Control (if isActive = true)
  │     └── Deactivate all prior active versions of this product
  │
  ├── 5. Create Recipe + RecipeIngredient records
  │
  └── 6. Generate Public Code (RC000001)
        └── Update recipeCode from "PENDING" to final code
```

**All steps execute within a single Prisma `$transaction`.**

### 6.2 Atomic Batch Creation with Ingredient Consumption

When a production batch is created with `consumeIngredients: true` and a valid `recipeId`:

```
POST /kitchen/prepared-batches (consumeIngredients: true)
  │
  ├── 1. Verify PreparedComponent exists and is active
  ├── 2. Verify DarkStore exists and is active
  │
  ├── 3. Recipe Scaling (if consumeIngredients = true)
  │     ├── Fetch Recipe with ingredients BOM
  │     ├── Scale Factor = quantityPrepared / recipe.portionSize
  │     └── For each ingredient:
  │           requiredQty = ingredient.quantityRequired × scaleFactor
  │
  ├── 4. Pre-Deduction Stock Validation
  │     └── For each ingredient:
  │           available = StoreInventory.quantityOnHand − quantityReserved
  │           IF available < requiredQty → 409 Conflict (entire TX rejected)
  │
  ├── 5. Create PreparedBatch record
  │     ├── quantityPrepared = quantityRemaining (initial yield)
  │     ├── batchStatus = ACTIVE
  │     └── Generate batchCode (PB000001)
  │
  ├── 6. Create PreparedStockMovement (type: PREPARATION)
  │     └── quantityDelta = +qty, previousQuantity = 0
  │
  └── 7. Deduct Raw Ingredients from StoreInventory
        └── For each ingredient:
              ├── StoreInventory.quantityOnHand -= requiredQty
              └── Create StockMovement (type: CONSUMPTION)
                    referenceType: "PREPARED_BATCH"
                    referenceId: "PB000001"
```

**All steps execute within a single Prisma `$transaction`. Failure at any point rolls back everything.**

### 6.3 Batch Consumption Workflow

```
POST /kitchen/prepared-batches/:id/consume
  │
  ├── 1. Validate batch exists and status is ACTIVE
  ├── 2. Validate quantity ≤ quantityRemaining
  │     └── IF exceeded → 409 Conflict
  ├── 3. Update PreparedBatch
  │     ├── quantityRemaining -= quantity
  │     └── IF quantityRemaining == 0 → batchStatus = DEPLETED
  └── 4. Create PreparedStockMovement
        ├── movementType: CONSUMPTION
        ├── quantityDelta: -quantity
        └── Balance transition: previousQuantity → resultingQuantity
```

### 6.4 Batch Wastage Workflow

```
POST /kitchen/prepared-batches/:id/waste
  │
  ├── 1. Validate batch exists and status is ACTIVE
  ├── 2. Validate quantity ≤ quantityRemaining
  ├── 3. Update PreparedBatch
  │     ├── quantityRemaining -= quantity
  │     └── IF quantityRemaining == 0 → batchStatus = DEPLETED
  └── 4. Create PreparedStockMovement
        ├── movementType: WASTAGE
        ├── quantityDelta: -quantity
        └── reason: User-supplied spoilage justification
```

---

## 7. Frontend Service Architecture

### 7.1 Service Layer Files

| Service File                                                                      | Functions                                                                                                                                                                 | Backend Endpoints                                           |
| :-------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------- |
| [`recipes.service.js`](./src/services/recipes.service.js)                         | `fetchRecipes`, `getRecipe`, `createRecipe`, `toggleRecipeStatus`                                                                                                         | `/kitchen/recipes`                                          |
| [`prepared-components.service.js`](./src/services/prepared-components.service.js) | `fetchPreparedComponents`, `getPreparedComponent`, `createPreparedComponent`, `fetchPreparedBatches`, `createPreparedBatch`, `consumePreparedBatch`, `wastePreparedBatch` | `/kitchen/prepared-components`, `/kitchen/prepared-batches` |
| [`api-client.js`](./src/services/api-client.js)                                   | Core HTTP fetch wrapper with Bearer JWT injection, auto-retry on 401                                                                                                      | Base HTTP layer                                             |

### 7.2 Service Directory Structure

```
src/services/
├── api-client.js                  # Core HTTP + JWT management
├── recipes.service.js             # Recipe CRUD + BOM operations
├── prepared-components.service.js # Components + Batches + Movements
├── inventory.service.js           # Raw inventory (used by batch creation)
├── stores.service.js              # Dark stores (used by batch store picker)
├── staff.service.js               # Kitchen staff (used by batch staff picker)
└── ...other modules
```

---

## 8. Screen Specifications & Features

### 8.1 Recipes Screen ([`src/screens/RecipesScreen.js`](./src/screens/RecipesScreen.js))

Provides end-to-end management of standardized recipe formulations and their Bill of Materials.

- **Data Fetching:** Calls `fetchRecipes()` on mount and on filter changes.
- **Search & Filtering:**
  - Real-time search by recipe code, product name, or product code.
  - Status filter pills: `All`, `Active`, `Draft`.
- **Recipe Card Grid:**
  - Displays recipe code (e.g., `RC000001`), product name, version number.
  - Portion yield, preparation time (minutes), estimated food cost.
  - Ingredients count badge and active/draft status indicator.
  - Author name and creation date.
- **Recipe Details Modal:**
  - Full preparation instructions (SOP text).
  - Author metadata (staff code, name, role).
  - Version history table showing all versions of the same product.
  - Complete BOM table: ingredient name, item code, required quantity, unit.
- **Formulate Recipe Modal (`POST /kitchen/recipes`):**
  - Product name input (auto-creates product if new).
  - Portion size, prep time, estimated cost fields.
  - Preparation instructions textarea.
  - **Dynamic BOM Builder:** Add/remove ingredient rows with:
    - Item picker (populated from live `InventoryItem` catalog).
    - Quantity required input (positive number).
    - Unit selector (e.g., `kg`, `g`, `litres`, `ml`, `pcs`).
  - Active status toggle.
  - Submit button disabled during network requests (`isSubmitting`).
- **Status Toggle:** Quick action to activate/deactivate a recipe version.
- **Empty & Error States:** Clear messages when no recipes exist, with actionable retry buttons on network failures.

### 8.2 Prepared Components Screen ([`src/screens/PreparedComponentsScreen.js`](./src/screens/PreparedComponentsScreen.js))

Integrates master component catalog management with real-time production batch tracking.

#### Tab 1: Active Kitchen Batches

- **Data Fetching:** Concurrently fetches `fetchPreparedBatches()`, `fetchPreparedComponents()`, `fetchStores()`, and `fetchStaff()`.
- **Filtering:**
  - Kitchen store selector (populated from live dark stores).
  - Component selector.
  - Status filter: `All`, `Active`, `Expired`, `Depleted`.
- **Batch Data Table:**
  - Batch code (e.g., `PB000001`), component name, kitchen store name.
  - Quantity prepared vs. remaining (with progress indicator).
  - Prepared by (staff name), preparation timestamp.
  - Use-by date with shelf-life status badges:
    - 🟢 `Valid` — expiry > 24h away.
    - 🟡 `Expiring Soon` — expiry within 24h.
    - 🔴 `Expired` — past use-by date.
  - Batch status badge (`ACTIVE`, `DEPLETED`, `EXPIRED`, `QUARANTINED`).
- **Quick Actions per Batch:**
  - **Record Usage:** Opens consumption modal.
  - **Log Spoilage:** Opens wastage modal.
- **Start Prep Batch Modal (`POST /kitchen/prepared-batches`):**
  - Component selector (populated from master catalog).
  - Kitchen store selector.
  - Quantity prepared input.
  - Shelf-life hours input (auto-calculates use-by timestamp).
  - Optional: Recipe reference selector + "Consume raw ingredients" toggle.
  - Staff selector for attribution.

#### Tab 2: Master Component Catalog

- **Data Fetching:** Calls `fetchPreparedComponents()`.
- **Search:** Filter by component code or name.
- **Component Cards:**
  - Component code (e.g., `PC000001`), name, stock unit.
  - Active batch count badge.
  - Aggregated total remaining stock across all active batches.
  - Active/inactive status indicator.
- **New Component Modal (`POST /kitchen/prepared-components`):**
  - Component name input (required, max 180 chars).
  - Stock unit input (required, e.g., `kg`, `litres`, `portions`, `trays`).
  - Active toggle.
- **Component Details Modal (`GET /kitchen/prepared-components/:id`):**
  - Full batch history table.
  - Movement ledger showing all stock movements for this component.

#### Batch Consumption Modal

- Batch code and component name displayed.
- Current remaining quantity shown.
- Quantity input (validated: must be > 0 and ≤ remaining).
- Optional reason text input.
- Confirmation before submit.
- On success: Batch quantity decremented; status auto-transitions to `DEPLETED` if fully consumed.

#### Spoilage / Wastage Modal

- Batch code and component name displayed.
- Current remaining quantity shown.
- Spoilage quantity input.
- Mandatory reason textarea (quality rejection justification).
- Confirmation before submit.
- On success: Creates `WASTAGE` movement in the audit ledger.

---

## 9. Cross-Module Integration Points

### 9.1 Kitchen Production ↔ Inventory System

The Kitchen Production module integrates with the Stores & Inventory module through atomic batch creation:

| Integration                             | Direction              | Mechanism                                                                                           |
| :-------------------------------------- | :--------------------- | :-------------------------------------------------------------------------------------------------- |
| **BOM Ingredient Validation**           | Production → Inventory | `RecipeIngredient.itemId` references `InventoryItem.id`                                             |
| **Stock Consumption on Batch Creation** | Production → Inventory | Atomic `StoreInventory.quantityOnHand` deduction within shared transaction                          |
| **Consumption Audit Trail**             | Production → Inventory | Creates `StockMovement` records with `referenceType: "PREPARED_BATCH"` and `referenceId: batchCode` |
| **Stock Availability Check**            | Production → Inventory | Pre-validates `available = quantityOnHand - quantityReserved ≥ required` before mutations           |

### 9.2 Kitchen Production ↔ Staff & Assignments

| Integration                   | Direction          | Mechanism                                                              |
| :---------------------------- | :----------------- | :--------------------------------------------------------------------- |
| **Recipe Author Attribution** | Production → Staff | `Recipe.createdByStaffId` → `KitchenStaff.id`                          |
| **Batch Creator Attribution** | Production → Staff | `PreparedBatch.preparedByStaffId` → `KitchenStaff.id`                  |
| **Movement Staff Logging**    | Production → Staff | `PreparedStockMovement.staffId` → `KitchenStaff.id`                    |
| **Role-Based Access**         | Staff → Production | `authorizeKitchenRoles` enforces MANAGER/CHEF/KITCHEN_STAFF boundaries |

### 9.3 Kitchen Production ↔ Dashboard

The Dashboard module aggregates production data for KPI display:

- Active recipes count.
- Active prepared batches count.
- Expiring-soon batches (use-by within 24h).
- Total prepared stock value across components.

---

## 10. Public Code Generation

All entities use a consistent public code generation utility ([`src/utils/public-code.js`](../Macra_Backend/src/utils/public-code.js)):

| Entity             | Prefix | Format                   | Example      |
| :----------------- | :----- | :----------------------- | :----------- |
| Product            | `PR`   | `PR` + 6-digit padded ID | `PR000001`   |
| Recipe             | `RC`   | `RC` + 6-digit padded ID | `RC000001`   |
| Prepared Component | `PC`   | `PC` + 6-digit padded ID | `PC000001`   |
| Prepared Batch     | `PB`   | `PB` + 6-digit padded ID | `PB000001`   |
| Prepared Movement  | `PM`   | `PM` + 6-digit padded ID | `PM000001`   |
| Stock Movement     | `SM`   | `SM` + 8-digit padded ID | `SM00000001` |

**Generation Strategy:** Records are created with `code: "PENDING"`, then immediately updated with the final code computed from the auto-incremented database ID. This two-step approach avoids sequence gaps and race conditions.

---

## 11. UI Design Tokens & Styling

All Kitchen Production components adhere to the centralized design system:

| Token Category        | Token / Value         | Application                                         |
| --------------------- | --------------------- | --------------------------------------------------- |
| **Primary Brand**     | `#2563EB`             | Active buttons, primary highlights, focused inputs  |
| **Primary Subtle**    | `#EFF6FF`             | Selected chip backgrounds, active card highlights   |
| **Canvas Background** | `#F5F7FB`             | Main viewport background                            |
| **Card Surface**      | `#FFFFFF`             | Cards, tables, modals, input containers             |
| **Border Divider**    | `#E2E8F0`             | Structural card and table borders (1px)             |
| **Primary Text**      | `#172B4D`             | Dark navy headings, recipe titles, primary values   |
| **Secondary Text**    | `#64748B`             | Subtitles, labels, descriptions                     |
| **Muted Text**        | `#94A3B8`             | Column headers, timestamps, placeholders            |
| **Success**           | `#16A34A` / `#F0FDF4` | Active batches, valid shelf-life badges             |
| **Warning**           | `#D97706` / `#FFFBEB` | Expiring-soon badges, draft recipe indicators       |
| **Critical**          | `#DC2626` / `#FEF2F2` | Expired batches, wastage records, validation errors |

---

## 12. Git Organization, Feature Branches & Commit Mapping

To maintain clean Git hygiene and adhere to modular release practices, the implementation is partitioned across dedicated feature branches in the frontend repository, and synced with backend commits.

### 12.1 Frontend Repository (`MACRA-IN/Macra_Kitchen_Module.git`)

| Branch                            | Commit Hash | Scope & Contents                                                                                                                                                                                                                                                                                                                                        |
| :-------------------------------- | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`feature/recipes`**             | `826b810`   | **Recipes Sub-module Only**<br>- `src/screens/RecipesScreen.js`<br>- `src/services/recipes.service.js`<br>- `src/components/layout/AppShell.js` (isolated recipe routing)<br>- `src/services/dashboardService.js` (recipes `implemented: true`)<br>- `kitchen_production.md` & audit report                                                             |
| **`feature/prepared-components`** | `8706dd8`   | **Prepared Components Sub-module Only**<br>- `src/screens/PreparedComponentsScreen.js`<br>- `src/services/prepared-components.service.js`<br>- `src/components/layout/AppShell.js` (isolated prepared-components routing)<br>- `src/services/dashboardService.js` (prepared-components `implemented: true`)<br>- `kitchen_production.md` & audit report |
| **`develop`**                     | `96169c3`   | **Full Production Integration**<br>- Unified `AppShell.js` routing both sub-modules<br>- Both `RecipesScreen.js` and `PreparedComponentsScreen.js`<br>- Both service layers active with full live API connections                                                                                                                                       |

### 12.2 Backend Repository (`MACRA-IN/macra_backend.git`)

| Branch     | Commit Hash | Scope & Contents                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| :--------- | :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`main`** | `f6424b8`   | **Kitchen Production Backend Endpoints & Infrastructure**<br>- `src/modules/recipes/` (routes & service)<br>- `src/modules/production/` (routes & service)<br>- `src/controllers/kitchen/` (recipe & production controllers)<br>- `src/app.js` route registrations<br>- `src/lib/prisma.js` (Neon IPv4 DNS resolution)<br>- `src/modules/auth/controller.js` (BigInt JSON serialization safety)<br>- `test/production.test.js` automated integration test suite |

---

## 13. Files Created & Modified

### 13.1 Backend (`Macra_Backend`)

- **Created:**
  - [`src/modules/recipes/service.js`](../Macra_Backend/src/modules/recipes/service.js) — Recipe CRUD, BOM management, version control logic
  - [`src/modules/recipes/routes.js`](../Macra_Backend/src/modules/recipes/routes.js) — Express routes with Zod schemas and role authorization
  - [`src/controllers/kitchen/recipes.controller.js`](../Macra_Backend/src/controllers/kitchen/recipes.controller.js) — Request/response handler layer
  - [`src/modules/production/service.js`](../Macra_Backend/src/modules/production/service.js) — Prepared components, batches, movements, atomic ingredient consumption
  - [`src/modules/production/routes.js`](../Macra_Backend/src/modules/production/routes.js) — Express routes for components, batches, consume, waste
  - [`src/controllers/kitchen/production.controller.js`](../Macra_Backend/src/controllers/kitchen/production.controller.js) — Request/response handler layer
  - [`test/production.test.js`](../Macra_Backend/test/production.test.js) — Automated integration test suite
- **Modified:**
  - [`src/app.js`](../Macra_Backend/src/app.js) — Mounted `/kitchen/recipes`, `/kitchen/prepared-components`, `/kitchen/prepared-batches`, `/kitchen/production`
  - [`src/lib/prisma.js`](../Macra_Backend/src/lib/prisma.js) — Added `dns.setDefaultResultOrder("ipv4first")` for resilient Neon Postgres connections
  - [`src/modules/auth/controller.js`](../Macra_Backend/src/modules/auth/controller.js) — Wrapped responses in `jsonSafe()` to prevent BigInt serialization exceptions

### 13.2 Frontend (`Macra_Frontend`)

- **Created:**
  - [`src/services/recipes.service.js`](./src/services/recipes.service.js) — Recipe API client functions
  - [`src/services/prepared-components.service.js`](./src/services/prepared-components.service.js) — Components, batches, and movements API client functions
  - [`src/screens/RecipesScreen.js`](./src/screens/RecipesScreen.js) — Full recipe management UI
  - [`src/screens/PreparedComponentsScreen.js`](./src/screens/PreparedComponentsScreen.js) — Two-tab production management UI
- **Modified:**
  - [`src/services/dashboardService.js`](./src/services/dashboardService.js) — Updated navigation flags `implemented: true` for Kitchen Production
  - [`src/components/layout/AppShell.js`](./src/components/layout/AppShell.js) — Registered screen imports and active module routing for Recipes and Prepared Components

---

## 14. Automated Test Suite & Backend Verification

All endpoints are verified via an automated test runner (`test/production.test.js`) connecting against real Neon PostgreSQL instances:

```bash
cd Macra_Backend
node test/production.test.js
```

### Verification Results

```
[TEST 1] Authenticating with kitchen credentials...
  -> Token generated successfully for CHEF / MANAGER.
[TEST 2] Fetching active dark stores...
  -> Found DarkStore ID 1 (Indiranagar Kitchen).
[TEST 3] Fetching inventory items for BOM ingredient mapping...
  -> Found 15 inventory items (Flour, Yeast, Olive Oil, Tomato Puree, etc.).
[TEST 4] Testing Recipe Formulation (POST /kitchen/recipes)...
  -> Created Recipe RC000001 (Signature Sourdough Crust) with 3 BOM ingredients.
[TEST 5] Testing Recipe Query (GET /kitchen/recipes)...
  -> Successfully fetched recipe list containing RC000001.
[TEST 6] Testing Master Component Creation (POST /kitchen/prepared-components)...
  -> Created Master Component PC000001 (Fermented Pizza Dough Base).
[TEST 7] Testing Batch Production Run (POST /kitchen/prepared-batches)...
  -> Prepared Batch PB000001 created (Yield: 25.000 KG, Use By: +48h).
  -> Recorded PREPARATION movement PM000001 (previous: 0, resulting: 25).
[TEST 8] Testing Batch Consumption (POST /kitchen/prepared-batches/:id/consume)...
  -> Consumed 5.000 KG. Remaining: 20.000 KG.
  -> Recorded CONSUMPTION movement PM000002.
[TEST 9] Testing Spoilage / Wastage (POST /kitchen/prepared-batches/:id/waste)...
  -> Logged 2.000 KG waste (reason: "Over-proofed"). Remaining: 18.000 KG.
  -> Recorded WASTAGE movement PM000003.
ALL PRODUCTION TESTS PASSED (9/9).
```

---

## 15. Development & Verification Guide

### 15.1 Prerequisites

- Node.js 18+ (tested on Node v24)
- PostgreSQL database (Neon connection string in backend `.env`)

### 15.2 Starting the Backend

```bash
cd Macra_Backend
npm install
npm start
# Server listens on http://localhost:3000
# Health check: http://localhost:3000/health
```

### 15.3 Starting the Frontend

```bash
cd Macra_Frontend
npm install
npx expo start --web
# Opens at http://localhost:8081
# Connects to backend at http://127.0.0.1:3000 by default
```

### 15.4 Environment Configuration

```env
# Backend .env
DATABASE_URL="postgresql://neondb_owner:***@ep-***.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="your-256-bit-secret"
JWT_EXPIRES_IN="20h"
PORT=3000
CORS_ORIGIN="http://localhost:8081"
OTP_CODE="0000"
```

### 15.5 Production Bundle Validation

```bash
cd Macra_Frontend
npx expo export -p web
# Generates optimized static bundle in dist/ with 0 errors
```

---

## 16. Known Limitations & Future Enhancements

1. **Version Immutability:** Recipes cannot be edited in-place; a new version is created to ensure full menu reproducibility and historical order costing integrity.
2. **Soft Deactivation:** Components and recipes are archived via `isActive: false` rather than hard database cascades to preserve past inventory ledgers.
3. **Automated Batch Depletion:** Batches transition from `ACTIVE` to `DEPLETED` automatically when `quantityRemaining` hits 0; an automated background worker can be added to mark batches as `EXPIRED` once `useByAt` timestamp elapses.
4. **Dynamic Ingredient Cost Rollup:** Currently `estimatedFoodCost` is stored with recipe formulation; future updates can automatically compute real-time food cost based on weighted average unit purchase price from `PurchaseOrderItem`.
