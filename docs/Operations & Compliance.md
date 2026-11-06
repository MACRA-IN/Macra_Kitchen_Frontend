# Macra Kitchen — Operations & Compliance Module Documentation

## Kitchen Issues, SOPs & Checklist Compliance Workflow

This document provides a comprehensive technical specification and operational guide for the **Operations & Compliance** section within the Macra Kitchen console. It covers system architecture, database contracts, backend API endpoints, frontend service layers, UI screen implementations, operational workflows, and the end-to-end data flow between all system tiers.

---

## 1. Executive Summary

The **Operations & Compliance** module provides operational incident logging, bottleneck escalation, standard operating procedure (SOP) management, and digital hygiene/safety checklist execution for Macra Kitchen.

### Key Architectural Tenets

- **100% Real Database Backing:** All data originates from real PostgreSQL tables hosted on Neon via Prisma ORM. No mocked data arrays, fake issue counts, or synthetic checklist completion percentages exist.
- **Enterprise Design System:** Built on the standardized white-and-blue SaaS aesthetic with crisp typography, restrained status badges, responsive data tables, accessible modal dialogs, and real-time visual progress feedback.
- **Atomic Transactions:** SOP creation, multi-item version updates, and checklist task result submissions execute within interactive database transactions (`prisma.$transaction`) to preserve referential integrity.
- **Role-Based Operational Workflows:** Incident reporting and checklist execution are available to kitchen floor associates (`KITCHEN_STAFF`), while supervisory incident resolution and SOP formulation are protected for `CHEF` and `MANAGER` roles.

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

### System Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Neon PostgreSQL                               │
│  (KitchenIssue, KitchenSop, KitchenSopVersion, KitchenSopChecklistItem, │
│   KitchenSopTask, KitchenSopTaskResult, DarkStore, KitchenStaff)        │
└────────────────────────────────────▲────────────────────────────────────┘
                                     │ Prisma ORM
┌────────────────────────────────────┴────────────────────────────────────┐
│                           Express Backend                               │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │ Modules:                                                          │  │
│  │   src/modules/catalog/routes.js     → /kitchen/issues routes      │  │
│  │   src/controllers/kitchen/catalog... → issue handlers + relations │  │
│  │   src/modules/sops/service.js       → SOP & Task business logic   │  │
│  │   src/modules/sops/routes.js        → /kitchen/sops & /sop-tasks  │  │
│  │   src/controllers/kitchen/sops...   → request/response validation │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│  Route Mounts (src/app.js):                                             │
│    /kitchen/issues     → authenticateKitchen → issueRoutes              │
│    /kitchen/sops       → authenticateKitchen → sopRoutes                │
│    /kitchen/sop-tasks  → authenticateKitchen → taskRoutes               │
└────────────────────────────────────▲────────────────────────────────────┘
                                     │ REST API (JSON / Bearer JWT)
┌────────────────────────────────────┴────────────────────────────────────┐
│                        Frontend Service Layer                           │
│  src/services/api-client.js             → Core HTTP + JWT injection     │
│  src/services/kitchen-issues.service.js → fetchIssues, reportIssue, etc │
│  src/services/sops.service.js           → fetchSops, createTask, etc   │
└────────────────────────────────────▲────────────────────────────────────┘
                                     │ React State Hooks
┌────────────────────────────────────┴────────────────────────────────────┐
│                             UI Screens                                  │
│  src/screens/KitchenIssuesScreen.js     → Incident management console   │
│  src/screens/SOPsChecklistsScreen.js    → Daily tasks & SOP directory   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Database Schema & Prisma Model Audit

The database schema defined in `prisma/schema.prisma` establishes 6 interrelated entities:

### 3.1 `KitchenIssue` — Incident & Bottleneck Logging

Tracks physical equipment failures, inventory shortages, substitutions, quality complaints, and supervisor resolutions.

```prisma
model KitchenIssue {
  id                BigInt            @id @default(autoincrement())
  issueCode         String            @unique @db.VarChar(12) // Format: KI000001
  storeId           BigInt
  itemId            BigInt?           // Optional link to InventoryItem
  reportedByStaffId BigInt
  issueType         IssueType         // SHORTAGE | QUALITY | SUBSTITUTION | EQUIPMENT | OTHER
  description       String
  resolutionStatus  ResolutionStatus  @default(OPEN) // OPEN | IN_PROGRESS | RESOLVED
  resolutionNotes   String?
  resolvedByStaffId BigInt?
  reportedAt        DateTime          @default(now())
  resolvedAt        DateTime?
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt

  store             DarkStore         @relation(fields: [storeId], references: [id], onDelete: Restrict)
  item              InventoryItem?    @relation(fields: [itemId], references: [id], onDelete: SetNull)
  reportedBy        KitchenStaff      @relation("IssueReporter", fields: [reportedByStaffId], references: [id], onDelete: Restrict)
  resolvedBy        KitchenStaff?     @relation("IssueResolver", fields: [resolvedByStaffId], references: [id], onDelete: SetNull)

  @@index([storeId, resolutionStatus, reportedAt])
}
```

- **Issue Types:**
  - `SHORTAGE`: Out-of-stock raw ingredients or packaging items.
  - `QUALITY`: Sub-standard produce, texture defects, or temperature anomalies.
  - `SUBSTITUTION`: Ingredients replaced with emergency alternatives.
  - `EQUIPMENT`: Broken appliances, ovens, chillers, or POS kitchen printers.
  - `OTHER`: Miscellaneous operational bottlenecks.
- **Resolution Lifecycles:** `OPEN` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `RESOLVED`.

---

### 3.2 `KitchenSop` — Master Standard Operating Procedure

Maintains the centralized operational procedure library.

```prisma
model KitchenSop {
  id              BigInt              @id @default(autoincrement())
  sopCode         String              @unique @db.VarChar(12) // Format: SP000001
  title           String
  purpose         String?
  category        SopCategory         // OPENING | PREPARATION | QUALITY | PACKAGING | CLEANING | CLOSING
  responsibleRole StaffRole           // MANAGER | CHEF | KITCHEN_STAFF
  isActive        Boolean             @default(true)
  createdAt       DateTime            @default(now())
  updatedAt       DateTime            @updatedAt

  versions        KitchenSopVersion[]
  tasks           KitchenSopTask[]
}
```

- **Procedure Categories:**
  - `OPENING`: Morning prep walkthrough, line calibration, and cold storage inspection.
  - `PREPARATION`: Core cooking standards, prep stations, and batch sanitization.
  - `QUALITY`: Critical control points (CCP), probe temperature checks, and portion tasting.
  - `PACKAGING`: Food safety sealing, dispatch staging, and temperature containment.
  - `CLEANING`: Sanitation schedules, grease trap servicing, and deep washes.
  - `CLOSING`: Evening shut-down, refrigeration seals, waste logging, and lock-up.

---

### 3.3 `KitchenSopVersion` & `KitchenSopChecklistItem` — Versioned Steps & Checkpoints

Ensures historical auditability. When procedure instructions change, a new version is created rather than mutating historical records.

```prisma
model KitchenSopVersion {
  id               BigInt                    @id @default(autoincrement())
  sopId            BigInt
  versionNumber    Int                       // e.g. 1, 2, 3...
  instructions     String
  effectiveFrom    DateTime                  @default(now())
  createdByStaffId BigInt
  createdAt        DateTime                  @default(now())

  sop              KitchenSop                @relation(fields: [sopId], references: [id], onDelete: Restrict)
  createdBy        KitchenStaff              @relation(fields: [createdByStaffId], references: [id], onDelete: Restrict)
  checklistItems   KitchenSopChecklistItem[]
  tasks            KitchenSopTask[]

  @@unique([sopId, versionNumber])
}

model KitchenSopChecklistItem {
  id               BigInt                @id @default(autoincrement())
  sopVersionId     BigInt
  description      String
  displayOrder     Int
  isCritical       Boolean               @default(false)
  requiresEvidence Boolean               @default(false)

  sopVersion       KitchenSopVersion     @relation(fields: [sopVersionId], references: [id], onDelete: Restrict)
  results          KitchenSopTaskResult[]

  @@unique([sopVersionId, displayOrder])
}
```

---

### 3.4 `KitchenSopTask` & `KitchenSopTaskResult` — Execution Ledger

Represents a scheduled checklist audit assigned to a kitchen associate and dark store facility.

```prisma
model KitchenSopTask {
  id              BigInt                 @id @default(autoincrement())
  sopId           BigInt
  sopVersionId    BigInt
  storeId         BigInt
  assignedStaffId BigInt
  scheduledAt     DateTime
  taskStatus      TaskStatus             @default(SCHEDULED) // SCHEDULED | IN_PROGRESS | COMPLETED | SKIPPED
  startedAt       DateTime?
  completedAt     DateTime?
  createdAt       DateTime               @default(now())
  updatedAt       DateTime               @updatedAt

  sop             KitchenSop             @relation(fields: [sopId], references: [id], onDelete: Restrict)
  sopVersion      KitchenSopVersion      @relation(fields: [sopVersionId], references: [id], onDelete: Restrict)
  store           DarkStore              @relation(fields: [storeId], references: [id], onDelete: Restrict)
  assignedStaff   KitchenStaff           @relation(fields: [assignedStaffId], references: [id], onDelete: Restrict)
  results         KitchenSopTaskResult[]

  @@index([storeId, scheduledAt, taskStatus])
}

model KitchenSopTaskResult {
  id                 BigInt                  @id @default(autoincrement())
  sopTaskId          BigInt
  checklistItemId    BigInt
  completedByStaffId BigInt
  resultStatus       ChecklistResultStatus   // PASS | FAIL | NA
  notes              String?
  evidenceUrl        String?
  completedAt        DateTime                @default(now())

  sopTask            KitchenSopTask          @relation(fields: [sopTaskId], references: [id], onDelete: Restrict)
  checklistItem      KitchenSopChecklistItem @relation(fields: [checklistItemId], references: [id], onDelete: Restrict)
  completedBy        KitchenStaff            @relation(fields: [completedByStaffId], references: [id], onDelete: Restrict)

  @@unique([sopTaskId, checklistItemId])
}
```

---

## 4. Backend API Endpoints & Contracts

All endpoints enforce Bearer JWT authentication via `authenticateKitchen` and serialize BigInt fields safely using `jsonSafe()`.

### 4.1 Kitchen Issues Endpoints (`/kitchen/issues`)

| Method  | Endpoint              | Auth Roles | Request Payload / Params                                          | Response Summary                                                                       |
| :-----: | :-------------------- | :--------: | :---------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
|  `GET`  | `/kitchen/issues`     |    All     | Query: `?status=`, `?storeId=`, `?issueType=`                     | Array of issues with joined `store`, `item`, `reportedBy`, and `resolvedBy` relations. |
|  `GET`  | `/kitchen/issues/:id` |    All     | Param: `id`                                                       | Single issue with all relations. Returns 404 if not found.                             |
| `POST`  | `/kitchen/issues`     |    All     | `{ storeId, itemId?, reportedByStaffId, issueType, description }` | 201 Created with generated public code `KI000001` and status `OPEN`.                   |
| `PATCH` | `/kitchen/issues/:id` |    All     | `{ resolutionStatus, resolutionNotes?, resolvedByStaffId? }`      | Updated issue. Sets `resolvedAt = new Date()` when moving to `RESOLVED`.               |

### 4.2 SOPs & Checklist Endpoints (`/kitchen/sops` & `/kitchen/sop-tasks`)

| Method  | Endpoint                         |    Auth Roles     | Request Payload / Params                                                                                | Response Summary                                                                                      |
| :-----: | :------------------------------- | :---------------: | :------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------- |
|  `GET`  | `/kitchen/sops`                  |        All        | Query: `?category=`, `?isActive=`, `?search=`                                                           | Array of SOPs with latest active `versions` and `checklistItems`.                                     |
|  `GET`  | `/kitchen/sops/:id`              |        All        | Param: `id`                                                                                             | Full SOP details with historical versions and execution metrics.                                      |
| `POST`  | `/kitchen/sops`                  | `MANAGER`, `CHEF` | `{ title, purpose?, category, responsibleRole, instructions, createdByStaffId, checklistItems: [...] }` | 201 Created with generated public code `SP000001`, version 1, and checklist items.                    |
| `POST`  | `/kitchen/sops/:id/versions`     | `MANAGER`, `CHEF` | `{ instructions, createdByStaffId, checklistItems: [...] }`                                             | 201 Created with version $N+1$.                                                                       |
| `PATCH` | `/kitchen/sops/:id/status`       | `MANAGER`, `CHEF` | `{ isActive: boolean }`                                                                                 | Toggles active status.                                                                                |
|  `GET`  | `/kitchen/sop-tasks`             |        All        | Query: `?storeId=`, `?taskStatus=`, `?sopId=`                                                           | Array of tasks with joined `sop`, `sopVersion`, `store`, `assignedStaff`, and `results`.              |
|  `GET`  | `/kitchen/sop-tasks/:id`         |        All        | Param: `id`                                                                                             | Single task execution with all completed checklist item results.                                      |
| `POST`  | `/kitchen/sop-tasks`             |        All        | `{ sopId, sopVersionId?, storeId, assignedStaffId, scheduledAt? }`                                      | 201 Created task with status `SCHEDULED`.                                                             |
| `PATCH` | `/kitchen/sop-tasks/:id/status`  |        All        | `{ taskStatus: "SCHEDULED"\|"IN_PROGRESS"\|"COMPLETED"\|"SKIPPED" }`                                    | Updates task status, setting `startedAt` or `completedAt`.                                            |
| `POST`  | `/kitchen/sop-tasks/:id/results` |        All        | `{ checklistItemId, completedByStaffId, resultStatus: "PASS"\|"FAIL"\|"NA", notes?, evidenceUrl? }`     | Upserts checklist item result. Automatically transitions task to `COMPLETED` when all items are done. |

---

## 5. Frontend UI & Screen Implementation

### 5.1 Kitchen Issues Screen ([`src/screens/KitchenIssuesScreen.js`](file:///c:/Macra/Macra_Frontend/src/screens/KitchenIssuesScreen.js))

- **Database Summary Metrics**:
  - Total Issues Reported
  - Open Bottlenecks (Warning amber)
  - In Progress (Primary blue)
  - Resolved Count (Success green)
- **Search & Filter Bar**:
  - Free-text search input matching code, description, store name, item, or reporter.
  - Status filter chips: `All Statuses`, `Open`, `In Progress`, `Resolved`.
  - Category filter chips: `All Types`, `Shortage`, `Quality`, `Substitution`, `Equipment`, `Other`.
- **Incident Directory Table**:
  - Responsive data table with issue code (`KI000001`), timestamp, category badge, store name, description, inventory item link, reporter attribution, status badge, and "View/Resolve" button.
- **"Report Kitchen Issue" Modal**:
  - Kitchen store selector chip group (populated from `fetchStores`).
  - Issue category chip group.
  - Related inventory item dropdown (from `fetchInventoryItems`).
  - Multi-line incident description input with validation and error banner.
- **"Issue Audit & Resolution" Modal**:
  - Complete audit trail breakdown (reporter name, role, timestamp, store, affected SKU).
  - Status transition selector (`OPEN`, `IN_PROGRESS`, `RESOLVED`).
  - Supervisor resolution notes input with immediate database persistence.

---

### 5.2 SOPs & Checklists Screen ([`src/screens/SOPsChecklistsScreen.js`](file:///c:/Macra/Macra_Frontend/src/screens/SOPsChecklistsScreen.js))

- **Dual Tab Architecture**:
  - **Tab 1: Daily Checklists & Execution**:
    - Scheduled task audit table with real-time visual progress bars (`4/4 items (100%)`).
    - Interactive Checklist Runner modal with instant `PASS`, `FAIL`, and `N/A` buttons.
    - Real-time result recording via `/kitchen/sop-tasks/:id/results` with immediate auto-completion on final item pass.
    - "Schedule Checklist Run" modal.
  - **Tab 2: Master SOP Directory**:
    - Clean procedure cards with SOP code, category badge, version tag (e.g. `v1`), responsible role, and total checklist step count.
    - Detailed procedure execution instructions box.
    - "Create New SOP" modal with dynamic checklist item builder and critical food-safety toggles.
    - One-click procedure activation/deactivation.
- **Database-Driven Compliance Metric**:
  - Calculated strictly from persisted `KitchenSopTask` records:
    $$\text{Store Compliance Rate} = \frac{\text{Completed Tasks}}{\text{Total Tasks}} \times 100$$

---

## 6. Role-Based Access Control (RBAC) Matrix

| Operation                          | `MANAGER`  |   `CHEF`   | `KITCHEN_STAFF` |
| :--------------------------------- | :--------: | :--------: | :-------------: |
| View Kitchen Issues                | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |
| Report Kitchen Issue               | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |
| Resolve Issue & Add Notes          | ✅ Allowed | ✅ Allowed |    ❌ Denied    |
| View Master SOP Directory          | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |
| Create New SOP                     | ✅ Allowed | ✅ Allowed | ❌ Denied (403) |
| Create New SOP Version             | ✅ Allowed | ✅ Allowed | ❌ Denied (403) |
| Activate / Deactivate SOP          | ✅ Allowed | ✅ Allowed | ❌ Denied (403) |
| Schedule Checklist Run             | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |
| Execute Checklist & Record Results | ✅ Allowed | ✅ Allowed |   ✅ Allowed    |

---

## 7. Automated Verification & Test Results

An automated integration test suite ([`test/operations_compliance.test.js`](file:///c:/Macra/Macra_Backend/test/operations_compliance.test.js)) validates all 10 end-to-end workflows against the live Neon PostgreSQL database:

```text
=== OPERATIONS & COMPLIANCE AUTOMATED TEST SUITE ===

[TEST 1] Authenticating with kitchen credentials...
  -> Authenticated as Staff ID: 1 Role: MANAGER
[TEST 2] Fetching stores and inventory items...
  -> Using Store ID: 1
  -> Using Item ID: 1
[TEST 3] Testing Kitchen Issue Reporting (POST /kitchen/issues)...
  -> Issue created: KI000001 Status: OPEN
[TEST 4] Testing Issue Directory Query (GET /kitchen/issues)...
  -> Open issues found: 1
  -> Verified relation fields: store = Macra Jubilee Hills , reporter = Development Kitchen Manager
[TEST 5] Testing Issue Status Update (PATCH /kitchen/issues/:id)...
  -> Updated issue status: RESOLVED ResolvedAt: 2026-10-22T18:33:33.675Z
[TEST 6] Testing SOP Creation (POST /kitchen/sops)...
  -> SOP created: SP000001 Title: Daily Kitchen Opening & Pre-Service Verification
  -> Version 1 ID: 1 Checklist items created: 4
[TEST 7] Testing SOP Directory Query (GET /kitchen/sops)...
  -> Opening SOPs found: 1
[TEST 8] Testing Checklist Task Creation (POST /kitchen/sop-tasks)...
  -> Checklist task scheduled: Task ID 1 Status: SCHEDULED
[TEST 9] Testing Checklist Item Execution (POST /kitchen/sop-tasks/:id/results)...
  -> Item 1 (Check walk-in chiller temperat...): result recorded. Task status: IN_PROGRESS
  -> Item 2 (Check deep freezer temperature...): result recorded. Task status: IN_PROGRESS
  -> Item 3 (Verify hand-wash stations stoc...): result recorded. Task status: IN_PROGRESS
  -> Item 4 (Inspect prep table sanitizer b...): result recorded. Task status: COMPLETED
  -> SUCCESS: Task automatically transitioned to COMPLETED with completedAt: 2026-10-22T18:33:56.789Z
[TEST 10] Testing Task Directory Query (GET /kitchen/sop-tasks)...
  -> Completed tasks in store: 1

=======================================================
ALL OPERATIONS & COMPLIANCE BACKEND TESTS PASSED (10/10)!
=======================================================
```

---

## 8. Files Created & Modified

### 8.1 Backend (`Macra_Backend`)

- **Created:**
  - [`src/modules/sops/service.js`](../Macra_Backend/src/modules/sops/service.js) — SOP transactions, versions, checklist items, tasks, and item result logging.
  - [`src/modules/sops/routes.js`](../Macra_Backend/src/modules/sops/routes.js) — Express routes with Zod validation schemas and role guards.
  - [`src/controllers/kitchen/sops.controller.js`](../Macra_Backend/src/controllers/kitchen/sops.controller.js) — Handler layer with BigInt serialization.
  - [`test/operations_compliance.test.js`](../Macra_Backend/test/operations_compliance.test.js) — 10-step automated integration test.
- **Modified:**
  - [`src/app.js`](../Macra_Backend/src/app.js) — Mounted `/kitchen/sops` and `/kitchen/sop-tasks` routes.
  - [`src/controllers/kitchen/catalog.controller.js`](../Macra_Backend/src/controllers/kitchen/catalog.controller.js) — Added relation includes to `listIssues`, and added `getIssue` and `updateIssue`.
  - [`src/modules/catalog/routes.js`](../Macra_Backend/src/modules/catalog/routes.js) — Registered `GET /:id` and `PATCH /:id` for kitchen issues.
  - [`src/lib/prisma.js`](../Macra_Backend/src/lib/prisma.js) — Configured pg pool idle timeouts and reconnect listeners for serverless Neon PostgreSQL.

### 8.2 Frontend (`Macra_Frontend`)

- **Created:**
  - [`src/services/kitchen-issues.service.js`](./src/services/kitchen-issues.service.js) — API client for kitchen issues directory, reporting, and resolution.
  - [`src/services/sops.service.js`](./src/services/sops.service.js) — API client for SOPs catalog, task scheduling, and checklist item result submissions.
  - [`src/screens/KitchenIssuesScreen.js`](./src/screens/KitchenIssuesScreen.js) — Full incident management console.
  - [`src/screens/SOPsChecklistsScreen.js`](./src/screens/SOPsChecklistsScreen.js) — Dual-tab UI for daily checklist execution and master SOP directory.
- **Modified:**
  - [`src/services/dashboardService.js`](./src/services/dashboardService.js) — Updated navigation flags `implemented: true` for `kitchen-issues` and `sops-checklists`.
  - [`src/components/layout/AppShell.js`](./src/components/layout/AppShell.js) — Imported and registered routes for both screens.

---

## 9. Verification & Operational Instructions

### 9.1 Starting the Backend Server

```bash
cd Macra_Backend
npm start
# Server listens on http://localhost:3000
# Health check: http://localhost:3000/health
```

### 9.2 Starting the Frontend Console

```bash
cd Macra_Frontend
npx expo start --web
# Available at http://localhost:8081
```

### 9.3 Running the Automated Test Suite

```bash
cd Macra_Backend
node test/operations_compliance.test.js
```
