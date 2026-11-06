# Macra Kitchen — Purchasing Backend API & Full-Stack Integration Report

**Date:** October 19, 2026  
**System:** Macra Kitchen Management Platform  
**Frontend Repository:** `https://github.com/MACRA-IN/Macra_Kitchen_Module.git` (Directory: `E:\Macra_Kitchen\macra_frontend`) — Branch: `develop`  
**Backend Repository:** `https://github.com/MACRA-IN/Macra_Kitchen_Backend.git` (Directory: `E:\Macra_Kitchen\macra_backend`) — Branch: `main`  
**Database:** PostgreSQL on Neon via Prisma ORM

---

## Executive Summary

The missing **Purchasing Backend API** has been designed, implemented, tested, and fully integrated with the Macra Kitchen React Native/Expo frontend. All operations run directly against the live Neon PostgreSQL database using the verified Prisma models (`PurchaseOrder`, `PurchaseOrderItem`, `PurchaseOrderReceipt`, `PurchaseOrderReceiptLine`, `StoreInventory`, `StockMovement`, `Supplier`, and `DarkStore`).

In strict alignment with the **Zero-Mock Policy**, all runtime procurement data originates from real database records.

---

## 1. Registered API Endpoints & Request/Response Contracts

The purchasing module is mounted in `macra_backend/src/app.js` under both `/kitchen/purchasing` and `/kitchen/purchase-orders`.

### 1.1 `GET /kitchen/purchasing` (and `/kitchen/purchase-orders`)

- **Authentication:** `authenticateKitchen` (Bearer JWT)
- **Authorization:** `MANAGER`, `CHEF`, `KITCHEN_STAFF`
- **Query Parameters (Zod Validated):**
  - `status`: Optional enum (`DRAFT`, `ORDERED`, `PARTIALLY_RECEIVED`, `RECEIVED`, `CANCELLED`)
  - `supplierId`: Optional BigInt
  - `storeId`: Optional BigInt
  - `limit`: Optional number (1–100, default 50)
  - `offset`: Optional number (default 0)
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "total": 0,
      "limit": 50,
      "offset": 0,
      "orders": []
    },
    "message": "OK"
  }
  ```

### 1.2 `GET /kitchen/purchasing/:id`

- **Authentication:** `authenticateKitchen`
- **Authorization:** All kitchen roles
- **Response (`200 OK`):** Full purchase order object including `supplier`, `store`, `createdBy` staff, `items` (with inventory item details, `quantityOrdered`, `quantityReceived`, `rejectedQuantity`, `unitPrice`, `lineTotal`, `outstandingQuantity`), `summary` (total calculated amount and quantities), and `receipts` history.

### 1.3 `POST /kitchen/purchasing`

- **Authentication:** `authenticateKitchen`
- **Authorization:** `MANAGER`, `CHEF`
- **Request Body (Zod Validated):**
  ```json
  {
    "supplierId": 1,
    "storeId": 1,
    "invoiceReference": "QUOTE-2026-001",
    "items": [
      {
        "itemId": 1,
        "quantityOrdered": 25.5,
        "unitPrice": 140.0
      }
    ]
  }
  ```
- **Business Validations:**
  - Verifies supplier exists and is active.
  - Verifies destination store exists and is active.
  - Verifies all item IDs exist in `InventoryItem`.
  - Disallows duplicate items in line item specifications.
  - Generates public code `PO00000001` via sequential ID and fixed width.
  - Sets `status: "DRAFT"` and `createdByStaffId: req.user.sub`.
- **Response (`201 Created`):** Populated draft purchase order.

### 1.4 `PATCH /kitchen/purchasing/:id`

- **Authentication:** `authenticateKitchen`
- **Authorization:** `MANAGER`, `CHEF`
- **Business Rules:** Allowed **only** when `status === "DRAFT"`. Rejects with `409 Conflict` if order is in any other status.
- **Request Body:** Partial update for `supplierId`, `storeId`, `invoiceReference`, or `items`.

### 1.5 `POST /kitchen/purchasing/:id/place`

- **Authentication:** `authenticateKitchen`
- **Authorization:** `MANAGER`, `CHEF`
- **Business Rules:**
  - Allowed **only** when `status === "DRAFT"`.
  - Rejects empty orders with `400 Bad Request`.
  - Transitions `status: "ORDERED"` and sets `orderedAt: new Date()`.
- **Response (`200 OK`):** Updated purchase order with status `ORDERED`.

### 1.6 `POST /kitchen/purchasing/:id/cancel`

- **Authentication:** `authenticateKitchen`
- **Authorization:** `MANAGER`, `CHEF`
- **Business Rules:**
  - Allowed from `DRAFT` or `ORDERED` (only if 0 items have been received).
  - Rejects cancellation with `409 Conflict` if physical stock has already been received into store inventory.
  - Transitions `status: "CANCELLED"`.

### 1.7 `POST /kitchen/purchasing/:id/receipts`

- **Authentication:** `authenticateKitchen`
- **Authorization:** `MANAGER`, `CHEF`, `KITCHEN_STAFF` (dock receiving)
- **Request Body (Zod Validated):**
  ```json
  {
    "receiptKey": "REC-PO00000001-BATCH-1",
    "lines": [
      {
        "purchaseOrderItemId": 1,
        "acceptedQuantity": 20.0,
        "rejectedQuantity": 0.5,
        "expiryAt": "2026-12-31T00:00:00.000Z"
      }
    ]
  }
  ```
- **Atomic Transaction & Ledger Integration (`Serializable` Isolation):**
  1. Verifies order status is `ORDERED` or `PARTIALLY_RECEIVED`.
  2. Enforces idempotency: If `receiptKey` was already processed, returns existing receipt.
  3. Validates that `acceptedQuantity <= (quantityOrdered - quantityReceived)` for each line item.
  4. Creates `PurchaseOrderReceipt` and `PurchaseOrderReceiptLine` records.
  5. Increments `PurchaseOrderItem.quantityReceived` and `rejectedQuantity`.
  6. **Store Inventory Update:** Auto-initializes or increments `StoreInventory.quantityOnHand` for `(storeId, itemId)`.
  7. **Stock Movement Ledger:** Creates immutable `StockMovement` entry with `movementType: "RECEIPT"`, `referenceType: "PURCHASE_ORDER"`, `referenceId: po.purchaseOrderCode`, capturing `previousQuantity`, `delta`, and `resultingQuantity`.
  8. **Order Status Recalculation:** If all items are fully received, transitions PO status to `RECEIVED`. If any item received, transitions to `PARTIALLY_RECEIVED`.

### 1.8 `GET /kitchen/purchasing/:id/receipts`

- **Authentication:** `authenticateKitchen`
- **Response (`200 OK`):** Historical array of receipt events, line quantities accepted/rejected, and timestamps.

---

## 2. Frontend Implementation & User Experience

The frontend service and screen were enhanced to deliver an enterprise-grade procurement experience.

### 2.1 Service Layer (`macra_frontend/src/services/purchasing.service.js`)

- `fetchPurchaseOrders({ storeId, status, supplierId })`
- `getPurchaseOrder(id)`
- `createPurchaseOrder(payload)`
- `updatePurchaseOrder(id, payload)`
- `placePurchaseOrder(id)`
- `cancelPurchaseOrder(id, reason)`
- `recordOrderReceipt(id, payload)`
- `fetchOrderReceipts(id)`
- `receivePurchasedStock(payload)` (Direct dock receiving)

### 2.2 Screen Implementation (`macra_frontend/src/screens/PurchasingScreen.js`)

1. **Interactive Navigation & Real-time KPIs:**
   - Total Orders (live database count)
   - Active Vendors (live supplier count)
   - Receiving Stores
   - Catalog SKUs
2. **Tab 1: Purchase Orders:**
   - Real-time search across PO code, vendor name, invoice reference.
   - Filter by destination store and lifecycle status.
   - Genuine empty state when database contains 0 orders, with a direct call-to-action to formulate a new order.
   - Data table displaying PO code, vendor, destination store, total amount (₹), order date, and status badges.
3. **Formulate Purchase Order Modal:**
   - Select real active suppliers from PostgreSQL.
   - Select destination dark store.
   - Enter optional invoice/quote reference.
   - Interactive line items builder: select catalog SKU, input quantity and unit price, preview live calculated line totals and estimated PO total value.
   - Submits to `POST /kitchen/purchasing` and creates a real `DRAFT` order.
4. **Order Details & Status Actions Modal:**
   - Displays complete order metadata and created-by staff details.
   - Lifecycle action triggers:
     - `DRAFT` orders: **Place Order (To Vendor)** and **Cancel Order**.
     - `ORDERED` / `PARTIALLY_RECEIVED` orders: **Receive Inward Goods** and **Cancel Order** (if unreceived).
     - `RECEIVED` orders: Closed status banner.
   - Detailed ordered items table showing Ordered, Received, Price, and Line Total.
   - Historical dock receipts section showing past deliveries and timestamps.
5. **Receive Inward Goods Modal:**
   - Prompts dock staff with remaining quantities per line item.
   - Validates accepted delivery quantities.
   - Invokes `POST /kitchen/purchasing/:id/receipts`, immediately synchronizing StoreInventory and StockMovement.
6. **Tab 2: Direct Inward Dock:**
   - Operational dock receiver for direct supplier deliveries without an upfront PO.

---

## 3. Automated Tests & Build Verification

### 3.1 Backend Test Suite (`npm test`)

Executed using Node's native test runner (`node --test`):

```text
✔ public codes use the database id and fixed width (1.03ms)
✔ BigInt values are safe for JSON responses (0.91ms)
✔ Purchasing Schemas: validate createOrderSchema (10.74ms)
✔ Purchasing Schemas: validate recordReceiptSchema (2.90ms)
✔ Purchasing Schemas: validate listOrdersQuery filters (4.36ms)
✔ Purchasing API Integration: listPurchaseOrders endpoint (8888.78ms)
ℹ tests 6 | pass 6 | fail 0 | cancelled 0 | skipped 0
```

### 3.2 Frontend Production Bundle (`npx expo export -p web`)

```text
Starting Metro Bundler
Web Bundled 2283ms index.js (240 modules)
Exported: dist
```

Export completed in 2283ms with **0 errors and 0 warnings**.

### 3.3 Visual Verification (Browser Subagent)

- **Purchasing Orders Tab (Empty State):** Captured in `purchasing_orders_empty_1792414792455.png`.
- **Formulate Purchase Order Modal:** Captured in `formulate_po_modal_1792414810148.png`.
- **Direct Inward Dock Tab:** Captured in `direct_dock_tab_1792425073944.png`.

---

## 4. Files Created or Modified

| Repository       | File                                               | Status   | Description                                                                 |
| ---------------- | -------------------------------------------------- | -------- | --------------------------------------------------------------------------- |
| `macra_backend`  | `src/modules/purchasing/schemas.js`                | Created  | Zod schemas for PO creation, listing query, and dock receipts               |
| `macra_backend`  | `src/modules/purchasing/service.js`                | Created  | Business logic, status transitions, atomic inventory transactions           |
| `macra_backend`  | `src/modules/purchasing/routes.js`                 | Created  | Express routes with role authorization and validation                       |
| `macra_backend`  | `src/controllers/kitchen/purchasing.controller.js` | Created  | HTTP controller mapping service calls to JSON responses                     |
| `macra_backend`  | `src/app.js`                                       | Modified | Mounted `/kitchen/purchasing` and `/kitchen/purchase-orders`                |
| `macra_backend`  | `src/middlewares/validate.js`                      | Modified | Fixed Express 5 `req.query` getter assignment using `Object.defineProperty` |
| `macra_backend`  | `test/purchasing.test.js`                          | Created  | Unit tests for purchasing validation schemas                                |
| `macra_backend`  | `test/integration.test.js`                         | Created  | Integration tests verifying authentication and endpoint responses           |
| `macra_frontend` | `src/services/purchasing.service.js`               | Modified | API client methods for real PO creation, transitions, and receipts          |
| `macra_frontend` | `src/screens/PurchasingScreen.js`                  | Modified | Complete UI for PO list, formulation modal, details, and dock receipts      |
| `macra_frontend` | `purchasing_backend_integration_report.md`         | Created  | Full audit and integration report                                           |

---

## 5. Git Status

- **Frontend (`E:\Macra_Kitchen\macra_frontend`):** On branch `develop`. All changes are untracked/unstaged. No automatic commit or push executed.
- **Backend (`E:\Macra_Kitchen\macra_backend`):** On branch `main`. All changes are untracked/unstaged. No automatic commit or push executed.
