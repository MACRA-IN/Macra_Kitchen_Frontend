# Macra Kitchen Frontend — Codebase Audit & Refactoring Plan (Phase 1)

> **Document Status:** Comprehensive Audit Completed. Awaiting User Approval before proceeding to Phase 2.  
> **Working Branch:** `refactor/kitchen-frontend-structure`  
> **Baseline Commit:** `3172e98` (develop)  
> **Golden Rule:** PURE STRUCTURAL REFACTOR. Zero behavioral, visual, endpoint, or state changes.

---

## Table of Contents

1. [Style Inventory & Pattern Clustering](#1-style-inventory--pattern-clustering)
2. [Screen Decomposition Plan (All 14 Screens)](#2-screen-decomposition-plan-all-14-screens)
3. [Service Review & Endpoint Callers Map](#3-service-review--endpoint-callers-map)
4. [Dead Code & Redundancy Registry](#4-dead-code--redundancy-registry)
5. [Target Folder Tree & Migration Map](#5-target-folder-tree--migration-map)
6. [Architectural Questions for Review](#6-architectural-questions-for-review)

---

## 1. Style Inventory & Pattern Clustering

The codebase contains **277 hardcoded color literals** outside the theme and **64 inline `style={{ ... }}` blocks**. Across all 14 screens and common components, style definitions fall into 9 distinct structural clusters.

### 1.1 Style Pattern Clusters

| Cluster                              | Total Rules | Files Involved                                            | Identical vs Similar Patterns                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| :----------------------------------- | :---------: | :-------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Buttons (`btn`, `button`)**        |   **107**   | All 14 screens, `Button.js`, `Header.js`, `AppShell.js`   | • **Primary Action:** 10 screens use identical `{ height: 42, paddingHorizontal: 16, borderRadius: 8, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' }`.<br>• **Secondary / Outline:** 8 screens use identical `{ height: 42, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface }`.<br>• **Danger / Destructive:** 5 screens use `{ backgroundColor: '#FEF2F2', borderColor: '#FECACA', color: '#DC2626' }`.<br>• **Icon Action Buttons:** Similar but varying dimensions (`32x32`, `36x36`, `38x38`). |
| **Cards (`card`, `summaryCard`)**    |   **92**    | 12 screens, `Card.js`, `SummaryCard.js`                   | • **Standard Metric Card:** Identical across 8 screens `{ backgroundColor: COLORS.surface, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, padding: 16 }`.<br>• **Interactive Card:** Identical hover state `{ borderColor: COLORS.primaryLight, backgroundColor: COLORS.surfaceSubtle }`.<br>• **Status Border Cards:** Similar with left-border accents (`borderLeftWidth: 4`).                                                                                                                                                                                                           |
| **Inputs & Form Controls**           |   **91**    | 11 screens, `SettingsModal.js`                            | • **Text Input Field:** Identical across 11 screens `{ height: 42, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, backgroundColor: COLORS.surface, fontSize: 14, color: COLORS.textPrimary }`.<br>• **Focused Ring:** Identical `{ borderColor: COLORS.primary, borderWidth: 1.5 }` (in `LoginScreen` and `PurchasingScreen`).<br>• **Dropdown Select Trigger:** Identical `{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 42, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border }`.        |
| **Badges & Chips (`badge`, `pill`)** |   **109**   | All 14 screens, `Badge.js`                                | • **Status Badges:** Identical color pairs for `ACTIVE`/`COMPLETED` (green: `#ECFDF5`/`#059669`), `PENDING`/`IN_PROGRESS` (amber: `#FFFBEB`/`#D97706`), `CRITICAL`/`CANCELLED` (red: `#FEF2F2`/`#DC2626`), `DRAFT` (slate: `#F1F5F9`/`#64748B`).<br>• **Role Chips:** Identical `{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 }`.                                                                                                                                                                                                                                                         |
| **Tables & Data Grids**              |   **180**   | 10 screens, `DataTable.js`                                | • **Table Container:** Identical `{ backgroundColor: COLORS.surface, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' }`.<br>• **Header Row (`th`):** Identical `{ flexDirection: 'row', backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 10, paddingHorizontal: 16 }`.<br>• **Data Row (`tr`):** Identical `{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' }`.                                                         |
| **Modals & Overlays**                |   **41**    | 9 screens, `Modal.js`, `HelpModal.js`, `SettingsModal.js` | • **Backdrop / Scrim:** Identical across all modals `{ flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.65)', justifyContent: 'center', alignItems: 'center', padding: 20 }`.<br>• **Modal Card:** Identical `{ backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', maxWidth: 600, width: '100%' }`.<br>• **Modal Header:** Identical `{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border }`.                                                 |
| **Headers & Titles**                 |   **185**   | All 14 screens, `Header.js`, `SectionHeading.js`          | • **Screen Title (`h1`):** Identical `{ fontSize: 22, fontWeight: '700', color: COLORS.textPrimary }`.<br>• **Subtitle / Meta Text:** Identical `{ fontSize: 13, color: COLORS.textSecondary, marginTop: 4 }`.<br>• **Section Header:** Identical `{ fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 12 }`.                                                                                                                                                                                                                                                                     |
| **Empty States**                     |   **12**    | 8 screens, `EmptyState.js`                                | • **Empty State Box:** Identical `{ padding: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.surface, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border }`.                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Layouts & Viewports**              |   **83**    | All 14 screens, `AppShell.js`                             | • **Screen Container:** Identical `{ flex: 1, backgroundColor: COLORS.background, padding: 20 }`.<br>• **Desktop Scroll Container:** Identical `{ maxWidth: 1440, width: '100%', alignSelf: 'center' }`.                                                                                                                                                                                                                                                                                                                                                                                                  |

### 1.2 Raw Token Literals Catalogued

- **Typography Scale (14 distinct font sizes):** `10px`, `11px`, `12px`, `13px`, `14px`, `15px`, `16px`, `17px`, `18px`, `20px`, `22px`, `24px`, `26px`, `28px`.
- **Distinct Hardcoded Color Literals (36 literals outside theme):**
  - **Slate / Neutrals:** `#FFFFFF`, `#FBFDFB`, `#FCFDFE`, `#F8FAFC`, `#F1F5F9`, `#E2E8F0`, `#CBD5E1`, `#94A3B8`, `#64748B`, `#475569`, `#334155`, `#1E293B`, `#0F172A`, `#0B1329`, `#000`.
  - **Emerald / Greens:** `#F0FDF4`, `#ECFDF5`, `#DCFCE7`, `#BBF7D0`, `#A7F3D0`, `#86EFAC`, `#16A34A`, `#15803D`, `#166534`, `#059669`, `#10B981`.
  - **Critical / Reds:** `#FEF2F2`, `#FECACA`, `#FCA5A5`, `#DC2626`.
  - **Info / Blues:** `#EFF6FF`, `#BFDBFE`, `#93C5FD`.
  - **Alpha Scrims:** `rgba(15, 23, 42, 0.65)`, `rgba(15, 23, 42, 0.45)`, `rgba(255, 255, 255, 0.06)`, `rgba(255, 255, 255, 0.08)`.

---

## 2. Screen Decomposition Plan (All 14 Screens)

To comply with the target architecture, each giant screen file will be refactored into:

- An **Orchestrator Screen Component** (`<Feature>Screen.js`, `<= 250 lines`).
- Dedicated **Sub-Components** in `features/<feature>/components/` (`<= 300 lines`).
- **Custom Hooks** in `features/<feature>/hooks/` (`<= 200 lines`).
- **Pure Utils & Constants** in `features/<feature>/utils/` and `constants.js`.
- **Verbatim Styles** in `<Component>.styles.js`.

### 2.1 Pilot Screen: `StockHistoryScreen` (763 lines) — Lowest Risk

- **Current State:** 763 lines, 10 `useState` hooks, 0 modals, movement table with filters and pagination.
- **Proposed Decomposition:**
  - `StockHistoryScreen.js` (~160 lines): Orchestrator, layout frame.
  - `components/StockMovementFilters.js` (~140 lines): Filter bar (type selector, date range, search).
  - `components/StockMovementTable.js` (~220 lines): Data table, badges, quantity delta coloring.
  - `components/StockMovementPagination.js` (~90 lines): Page indicators, next/prev controls.
  - `hooks/useStockMovements.js` (~150 lines): Fetch logic, pagination state, filter application.
  - `constants.js` (~40 lines): Movement type enum, table column definitions.
  - `StockHistoryScreen.styles.js` (~180 lines): Verbatim extracted styles.

### 2.2 `StoresScreen` (934 lines)

- **Current State:** 934 lines, 17 `useState` hooks, 3 modals (Create Store, Edit Store, Store Details).
- **Proposed Decomposition:**
  - `StoresScreen.js` (~180 lines): Orchestrator.
  - `components/StoreCardsGrid.js` (~220 lines): Responsive grid of outlet cards.
  - `components/StoreCreateModal.js` (~210 lines): New store form modal.
  - `components/StoreEditModal.js` (~190 lines): Edit outlet form modal.
  - `components/StoreDetailModal.js` (~150 lines): Detailed store view modal.
  - `hooks/useStoresManagement.js` (~180 lines): Store CRUD state and active store sync.
  - `constants.js` (~30 lines): Facility types, status options.
  - `StoresScreen.styles.js` (~220 lines).

### 2.3 `SuppliersScreen` (959 lines)

- **Current State:** 959 lines, 13 `useState` hooks, 3 modals (Add Supplier, Edit Supplier, Supplier POs).
- **Proposed Decomposition:**
  - `SuppliersScreen.js` (~170 lines): Orchestrator.
  - `components/SupplierTable.js` (~230 lines): Vendor table with category tags.
  - `components/SupplierFormModal.js` (~240 lines): Combined Create/Edit vendor form.
  - `components/SupplierDetailModal.js` (~160 lines): Vendor details & terms modal.
  - `hooks/useSuppliers.js` (~160 lines): Vendor fetch and mutation handling.
  - `constants.js` (~40 lines): Category tags, payment term enums.
  - `SuppliersScreen.styles.js` (~200 lines).

### 2.4 `InventoryScreen` (1,101 lines)

- **Current State:** 1,101 lines, 21 `useState` hooks, 2 modals (Create Item, Stock Threshold Adjustment).
- **Proposed Decomposition:**
  - `InventoryScreen.js` (~190 lines): Orchestrator.
  - `components/InventoryCatalogTable.js` (~260 lines): SKU list, stock units, reorder points.
  - `components/InventoryItemModal.js` (~220 lines): Item creation/editing form.
  - `components/InventoryStockAdjustModal.js` (~180 lines): Threshold adjustment modal.
  - `components/InventoryFilters.js` (~110 lines): Category and perishable filter chips.
  - `hooks/useInventoryData.js` (~190 lines): Catalog and per-store balances state.
  - `constants.js` (~50 lines): Unit types, inventory categories.
  - `InventoryScreen.styles.js` (~240 lines).

### 2.5 `StockOperationsScreen` (978 lines)

- **Current State:** 978 lines, 17 `useState` hooks, 1 modal (Operation Success/Confirmation).
- **Proposed Decomposition:**
  - `StockOperationsScreen.js` (~180 lines): Tab switcher & wizard container.
  - `components/ReceiptOperationForm.js` (~240 lines): Supplier receipt entry.
  - `components/ConsumptionOperationForm.js` (~210 lines): Prep consumption entry.
  - `components/WastageOperationForm.js` (~220 lines): Spoilage/wastage logging.
  - `components/AdjustmentOperationForm.js` (~210 lines): Physical reconciliation form.
  - `hooks/useStockOperations.js` (~170 lines): Ledger mutation execution.
  - `constants.js` (~40 lines): Operation types, reason presets.
  - `StockOperationsScreen.styles.js` (~210 lines).

### 2.6 `DashboardScreen` (1,023 lines)

- **Current State:** 1,023 lines, 3 `useState` hooks, health meters, stat cards, live alerts.
- **Proposed Decomposition:**
  - `DashboardScreen.js` (~190 lines): Grid orchestrator.
  - `components/HealthMeterCard.js` (~180 lines): Visual kitchen health score card.
  - `components/StockAlertsSection.js` (~200 lines): Critical depletion warning list.
  - `components/QuickActionGrid.js` (~160 lines): Direct action button cards.
  - `components/StoreSummaryStats.js` (~170 lines): High-level operational KPIs.
  - `hooks/useDashboardData.js` (~150 lines): Aggregate data loader.
  - `DashboardScreen.styles.js` (~220 lines).

### 2.7 `RecipesScreen` (1,106 lines)

- **Current State:** 1,106 lines, 15 `useState` hooks, 2 modals (Create Recipe, Recipe Detail / BOM).
- **Proposed Decomposition:**
  - `RecipesScreen.js` (~170 lines): Orchestrator.
  - `components/RecipeCardGrid.js` (~230 lines): Recipe cards with target costs.
  - `components/RecipeFormModal.js` (~260 lines): Recipe builder with ingredient line items.
  - `components/RecipeDetailModal.js` (~210 lines): Cooking steps & allergen viewer.
  - `hooks/useRecipes.js` (~160 lines): Recipe lifecycle and ingredient lookup.
  - `constants.js` (~30 lines): Portion units, difficulty levels.
  - `RecipesScreen.styles.js` (~210 lines).

### 2.8 `KitchenIssuesScreen` (1,164 lines)

- **Current State:** 1,164 lines, 18 `useState` hooks, 2 modals (Report Issue, Resolve Issue).
- **Proposed Decomposition:**
  - `KitchenIssuesScreen.js` (~180 lines): Orchestrator.
  - `components/IssueListTable.js` (~240 lines): Ticket table with severity pills.
  - `components/ReportIssueModal.js` (~220 lines): Incident logging form.
  - `components/ResolveIssueModal.js` (~180 lines): Resolution notes and status updater.
  - `hooks/useKitchenIssues.js` (~170 lines): Issue ticketing state.
  - `constants.js` (~40 lines): Severity levels, category options.
  - `KitchenIssuesScreen.styles.js` (~220 lines).

### 2.9 `ReportsScreen` (1,193 lines)

- **Current State:** 1,193 lines, 12 `useState` hooks, analytical charts, variance tables.
- **Proposed Decomposition:**
  - `ReportsScreen.js` (~180 lines): Report tab orchestrator.
  - `components/WastageReportView.js` (~240 lines): Spoilage breakdown by category.
  - `components/VarianceReportView.js` (~230 lines): Actual vs theoretical food cost table.
  - `components/CrossKitchenComparison.js` (~210 lines): Multi-store KPI comparison.
  - `components/OperationalAlertsLog.js` (~190 lines): Historic alert log.
  - `hooks/useReportsData.js` (~180 lines): Multi-endpoint report aggregator.
  - `ReportsScreen.styles.js` (~240 lines).

### 2.10 `PreparedComponentsScreen` (1,274 lines)

- **Current State:** 1,274 lines, 26 `useState` hooks, 4 modals (Create Component, Create Batch, Consume Batch, Waste Batch).
- **Proposed Decomposition:**
  - `PreparedComponentsScreen.js` (~190 lines): Orchestrator.
  - `components/ComponentsCatalogTable.js` (~220 lines): Sub-recipe definitions table.
  - `components/BatchesTrackingTable.js` (~240 lines): Active batches with expiry timers.
  - `components/BatchActionModals.js` (~260 lines): Batch creation, consumption, and wastage dialogs.
  - `hooks/usePreparedComponents.js` (~190 lines): Batch calculations and CRUD.
  - `constants.js` (~40 lines): Expiry presets, batch units.
  - `PreparedComponentsScreen.styles.js` (~240 lines).

### 2.11 `SOPsChecklistsScreen` (1,776 lines)

- **Current State:** 1,776 lines, 23 `useState` hooks, 3 modals (Create SOP, Execute Task, SOP Version History).
- **Proposed Decomposition:**
  - `SOPsChecklistsScreen.js` (~190 lines): Orchestrator.
  - `components/SOPDirectoryTable.js` (~240 lines): Master standard operating procedures.
  - `components/SOPTasksList.js` (~240 lines): Scheduled audit tasks and shift execution.
  - `components/SOPTaskExecuteModal.js` (~250 lines): Interactive checklist completion dialog.
  - `components/SOPFormModal.js` (~230 lines): Procedure authoring dialog.
  - `hooks/useSOPs.js` (~190 lines): SOP compliance state and checklist completion logic.
  - `constants.js` (~40 lines): Shift options, frequency types.
  - `SOPsChecklistsScreen.styles.js` (~260 lines).

### 2.12 `PurchasingScreen` (1,842 lines)

- **Current State:** 1,842 lines, 27 `useState` hooks, 3 modals (Draft PO, PO Details & GRN Receipt, Cancel PO).
- **Proposed Decomposition:**
  - `PurchasingScreen.js` (~190 lines): Orchestrator.
  - `components/PurchaseOrderTable.js` (~260 lines): PO list with status badges and totals.
  - `components/PurchaseOrderDraftModal.js` (~280 lines): PO authoring with supplier & line-item calculations.
  - `components/PurchaseOrderDetailModal.js` (~260 lines): PO inspection, placement, and receipt recording.
  - `components/PurchaseOrderCancelModal.js` (~120 lines): Cancellation confirmation modal.
  - `hooks/usePurchasing.js` (~200 lines): Order drafting, totals math, receipt verification.
  - `constants.js` (~40 lines): PO status flow, filter presets.
  - `PurchasingScreen.styles.js` (~280 lines).

### 2.13 `StaffScreen` (1,989 lines) — Highest Line Count

- **Current State:** 1,989 lines, 23 `useState` hooks, 5 modals (Add Staff, Edit Staff, Assign Stores, Manage Permissions, Reset Password).
- **Proposed Decomposition:**
  - `StaffScreen.js` (~190 lines): Tab switcher (Directory, Assignments, Roles).
  - `components/StaffDirectoryTable.js` (~250 lines): Staff member roster.
  - `components/StaffFormModal.js` (~260 lines): Add/Edit staff profile.
  - `components/StaffAssignmentModal.js` (~220 lines): Dark store roster allocation dialog.
  - `components/StaffPermissionsModal.js` (~260 lines): Granular permission toggle sheet.
  - `hooks/useStaffManagement.js` (~200 lines): Staff lifecycle, assignment map, permissions.
  - `constants.js` (~50 lines): Role definitions, permission codes.
  - `StaffScreen.styles.js` (~280 lines).

### 2.14 `LoginScreen` (1,130 lines) — Auth-Critical

- **Current State:** 1,130 lines, 18 `useState` hooks, 1 modal (Forgot Password OTP Reset), 82 hardcoded colors.
- **Proposed Decomposition:**
  - `LoginScreen.js` (~180 lines): Layout frame & auth method tabs (Password vs OTP).
  - `components/PasswordLoginForm.js` (~210 lines): Phone/Password form with show/hide password toggle.
  - `components/OtpLoginForm.js` (~190 lines): Phone/OTP request & verification flow.
  - `components/ForgotPasswordModal.js` (~240 lines): Multi-step password reset dialog.
  - `hooks/useLoginFlow.js` (~180 lines): Auth state machine, input sanitization, error messages.
  - `constants.js` (~30 lines): Auth modes, test credentials helpers.
  - `LoginScreen.styles.js` (~260 lines).

---

## 3. Service Review & Endpoint Callers Map

### 3.1 Master Service Function Directory

| Service File                         | Function Export               |   HTTP   | Endpoint Path                             | Caller Screen(s) / Components                                                                                                                                                                                                  |
| :----------------------------------- | :---------------------------- | :------: | :---------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`auth.service.js`**                | `loginWithPhoneAndPassword`   |  `POST`  | `/api/v1/auth/login`                      | `LoginScreen.js`                                                                                                                                                                                                               |
|                                      | `requestStaffOtp`             |  `POST`  | `/api/v1/auth/otp/request`                | `LoginScreen.js`, `StaffScreen.js`                                                                                                                                                                                             |
|                                      | `verifyStaffOtp`              |  `POST`  | `/api/v1/auth/otp/verify`                 | `LoginScreen.js`, `StaffScreen.js`                                                                                                                                                                                             |
|                                      | `resetPasswordWithOtp`        |  `POST`  | `/api/v1/auth/password/reset`             | `LoginScreen.js`                                                                                                                                                                                                               |
|                                      | `changeUserPassword`          |  `POST`  | `/api/v1/auth/password/change`            | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `fetchCurrentUser`            |  `GET`   | `/api/v1/auth/me`                         | `AppShell.js`                                                                                                                                                                                                                  |
|                                      | `logoutStaff`                 |  `POST`  | `/api/v1/auth/logout`                     | `AppShell.js`, `StaffScreen.js`                                                                                                                                                                                                |
|                                      | `getActiveStaffProfile`       |    -     | Memory / Token store                      | `AppShell.js`, `PurchasingScreen.js`, `StaffScreen.js`                                                                                                                                                                         |
| **`assignments.service.js`**         | `fetchAssignments`            |  `GET`   | `/kitchen/assignments${query}`            | `StaffScreen.js`                                                                                                                                                                                                               |
|                                      | `createAssignment`            |  `POST`  | `/api/v1/assignments`                     | `StaffScreen.js`                                                                                                                                                                                                               |
|                                      | `fetchEnrichedAssignments`    |  `GET`   | Aggregated helper                         | `StaffScreen.js`                                                                                                                                                                                                               |
| **`catalog.service.js`**             | `fetchStaff`                  |  `GET`   | `/api/v1/staff`                           | `StockOperationsScreen.js`                                                                                                                                                                                                     |
|                                      | `fetchIssues`                 |  `GET`   | `/kitchen/issues${query}`                 | `dashboard.service.js`                                                                                                                                                                                                         |
|                                      | `createIssue`                 |  `POST`  | `/api/v1/issues`                          | _(None - uncalled duplicate)_                                                                                                                                                                                                  |
| **`dashboard.service.js`**           | `getNavigationModules`        |    -     | Local Config                              | `AppShell.js`                                                                                                                                                                                                                  |
|                                      | `getQuickActions`             |    -     | Local Config                              | `AppShell.js`, `DashboardScreen.js`                                                                                                                                                                                            |
|                                      | `loadDashboardData`           |  `GET`   | Multi-call aggregator                     | `DashboardScreen.js`                                                                                                                                                                                                           |
| **`inventory.service.js`**           | `fetchItems`                  |  `GET`   | `/api/v1/inventory`                       | `InventoryScreen`, `KitchenIssuesScreen`, `PurchasingScreen`, `RecipesScreen`, `StockHistoryScreen`, `StockOperationsScreen`                                                                                                   |
|                                      | `fetchInventoryItems`         |  `GET`   | Alias to `fetchItems`                     | `KitchenIssuesScreen.js`                                                                                                                                                                                                       |
|                                      | `fetchItem`                   |  `GET`   | `/kitchen/inventory/${id}`                | `InventoryScreen`, `PurchasingScreen`, `RecipesScreen`                                                                                                                                                                         |
|                                      | `createItem`                  |  `POST`  | `/api/v1/inventory`                       | `InventoryScreen.js`                                                                                                                                                                                                           |
|                                      | `fetchStoreInventory`         |  `GET`   | `/kitchen/inventory/stores/${id}`         | `InventoryScreen.js`, `StockOperationsScreen.js`                                                                                                                                                                               |
| **`kitchen-issues.service.js`**      | `fetchIssues`                 |  `GET`   | `/kitchen/issues${qs}`                    | `KitchenIssuesScreen.js`, `AppShell.js`                                                                                                                                                                                        |
|                                      | `getIssue`                    |  `GET`   | `/kitchen/issues/${id}`                   | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `reportIssue`                 |  `POST`  | `/api/v1/issues`                          | `KitchenIssuesScreen.js`                                                                                                                                                                                                       |
|                                      | `updateIssue`                 | `PATCH`  | `/kitchen/issues/${id}`                   | `KitchenIssuesScreen.js`                                                                                                                                                                                                       |
| **`prepared-components.service.js`** | `fetchPreparedComponents`     |  `GET`   | `/kitchen/prepared-components${qs}`       | `PreparedComponentsScreen.js`                                                                                                                                                                                                  |
|                                      | `getPreparedComponent`        |  `GET`   | `/kitchen/prepared-components/${id}`      | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `createPreparedComponent`     |  `POST`  | `/api/v1/prepared-components`             | `PreparedComponentsScreen.js`                                                                                                                                                                                                  |
|                                      | `fetchPreparedBatches`        |  `GET`   | `/kitchen/prepared-batches${qs}`          | `PreparedComponentsScreen.js`                                                                                                                                                                                                  |
|                                      | `createPreparedBatch`         |  `POST`  | `/api/v1/prepared-batches`                | `PreparedComponentsScreen.js`                                                                                                                                                                                                  |
|                                      | `consumePreparedBatch`        |  `POST`  | `/kitchen/prepared-batches/${id}/consume` | `PreparedComponentsScreen.js`                                                                                                                                                                                                  |
|                                      | `wastePreparedBatch`          |  `POST`  | `/kitchen/prepared-batches/${id}/waste`   | `PreparedComponentsScreen.js`                                                                                                                                                                                                  |
| **`purchasing.service.js`**          | `fetchPurchaseOrders`         |  `GET`   | `/kitchen/purchasing${qs}`                | `PurchasingScreen.js`                                                                                                                                                                                                          |
|                                      | `getPurchaseOrder`            |  `GET`   | `/kitchen/purchasing/${id}`               | `PurchasingScreen.js`                                                                                                                                                                                                          |
|                                      | `createPurchaseOrder`         |  `POST`  | `/api/v1/purchasing`                      | `PurchasingScreen.js`                                                                                                                                                                                                          |
|                                      | `updatePurchaseOrder`         | `PATCH`  | `/kitchen/purchasing/${id}`               | `PurchasingScreen.js`                                                                                                                                                                                                          |
|                                      | `placePurchaseOrder`          |  `POST`  | `/kitchen/purchasing/${id}/place`         | `PurchasingScreen.js`                                                                                                                                                                                                          |
|                                      | `cancelPurchaseOrder`         |  `POST`  | `/kitchen/purchasing/${id}/cancel`        | `PurchasingScreen.js`                                                                                                                                                                                                          |
|                                      | `recordOrderReceipt`          |  `POST`  | `/kitchen/purchasing/${id}/receipts`      | `PurchasingScreen.js`                                                                                                                                                                                                          |
|                                      | `fetchOrderReceipts`          |  `GET`   | `/kitchen/purchasing/${id}/receipts`      | `PurchasingScreen.js`                                                                                                                                                                                                          |
|                                      | `receivePurchasedStock`       |  `POST`  | Alias to `recordOrderReceipt`             | _(None - uncalled alias)_                                                                                                                                                                                                      |
| **`recipes.service.js`**             | `fetchRecipes`                |  `GET`   | `/kitchen/recipes${qs}`                   | `RecipesScreen.js`                                                                                                                                                                                                             |
|                                      | `getRecipe`                   |  `GET`   | `/kitchen/recipes/${id}`                  | `RecipesScreen.js`                                                                                                                                                                                                             |
|                                      | `createRecipe`                |  `POST`  | `/api/v1/recipes`                         | `RecipesScreen.js`                                                                                                                                                                                                             |
|                                      | `toggleRecipeStatus`          | `PATCH`  | `/kitchen/recipes/${id}/status`           | `RecipesScreen.js`                                                                                                                                                                                                             |
| **`reports.service.js`**             | `fetchReportsSummary`         |  `GET`   | `/kitchen/reports/summary${qs}`           | `ReportsScreen.js`                                                                                                                                                                                                             |
|                                      | `fetchWastageReport`          |  `GET`   | `/kitchen/reports/wastage${qs}`           | `ReportsScreen.js`                                                                                                                                                                                                             |
|                                      | `fetchFoodCostVariance`       |  `GET`   | `/kitchen/reports/variance${qs}`          | `ReportsScreen.js`                                                                                                                                                                                                             |
|                                      | `fetchCrossKitchenComparison` |  `GET`   | `/kitchen/reports/cross-kitchen${qs}`     | `ReportsScreen.js`                                                                                                                                                                                                             |
|                                      | `fetchInventoryMovements`     |  `GET`   | `/kitchen/reports/movements${qs}`         | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `fetchOperationalAlerts`      |  `GET`   | `/kitchen/reports/alerts${qs}`            | `ReportsScreen.js`                                                                                                                                                                                                             |
|                                      | `formatCurrency`              |    -     | Pure utility function                     | `ReportsScreen.js`                                                                                                                                                                                                             |
| **`sops.service.js`**                | `fetchSops`                   |  `GET`   | `/kitchen/sops${qs}`                      | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
|                                      | `getSop`                      |  `GET`   | `/kitchen/sops/${id}`                     | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
|                                      | `createSop`                   |  `POST`  | `/api/v1/sops`                            | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
|                                      | `createSopVersion`            |  `POST`  | `/kitchen/sops/${id}/versions`            | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `toggleSopStatus`             | `PATCH`  | `/kitchen/sops/${id}/status`              | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
|                                      | `fetchTasks`                  |  `GET`   | `/kitchen/sop-tasks${qs}`                 | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
|                                      | `getTask`                     |  `GET`   | `/kitchen/sop-tasks/${id}`                | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
|                                      | `createTask`                  |  `POST`  | `/api/v1/sop-tasks`                       | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
|                                      | `updateTaskStatus`            | `PATCH`  | `/kitchen/sop-tasks/${id}/status`         | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
|                                      | `submitTaskResult`            |  `POST`  | `/kitchen/sop-tasks/${id}/results`        | `SOPsChecklistsScreen.js`                                                                                                                                                                                                      |
| **`staff.service.js`**               | `STAFF_ROLES`                 |    -     | Local Config                              | `StaffScreen.js`                                                                                                                                                                                                               |
|                                      | `fetchStaff`                  |  `GET`   | `/kitchen/staff${qs}`                     | `StaffScreen.js`, `SOPsChecklistsScreen.js`                                                                                                                                                                                    |
|                                      | `fetchStaffById`              |  `GET`   | Array lookup                              | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `createStaff`                 |  `POST`  | `/api/v1/staff`                           | `StaffScreen.js`                                                                                                                                                                                                               |
|                                      | `updateStaff`                 | `PATCH`  | `/kitchen/staff/${id}`                    | `StaffScreen.js`                                                                                                                                                                                                               |
|                                      | `fetchStaffPermissions`       |  `GET`   | `/kitchen/staff/${id}/permissions`        | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `grantStaffPermission`        |  `POST`  | `/kitchen/staff/${id}/permissions`        | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `revokeStaffPermission`       | `DELETE` | `/kitchen/staff/${id}/permissions/${id}`  | _(None - uncalled utility)_                                                                                                                                                                                                    |
| **`stock-history.service.js`**       | `fetchStockMovements`         |  `GET`   | `/kitchen/inventory/movements?limit=...`  | `StockHistoryScreen.js`                                                                                                                                                                                                        |
| **`stock-operations.service.js`**    | `recordReceipt`               |  `POST`  | `/api/v1/inventory/receipts`              | `StockOperationsScreen.js`                                                                                                                                                                                                     |
|                                      | `recordConsumption`           |  `POST`  | `/api/v1/inventory/consumption`           | `StockOperationsScreen.js`                                                                                                                                                                                                     |
|                                      | `recordWastage`               |  `POST`  | `/api/v1/inventory/wastage`               | `StockOperationsScreen.js`                                                                                                                                                                                                     |
|                                      | `recordAdjustment`            |  `POST`  | `/api/v1/inventory/adjustments`           | `StockOperationsScreen.js`                                                                                                                                                                                                     |
| **`stores.service.js`**              | `fetchStores`                 |  `GET`   | `/api/v1/stores`                          | `AppShell.js`, `InventoryScreen`, `KitchenIssuesScreen`, `PreparedComponentsScreen`, `PurchasingScreen`, `ReportsScreen`, `SOPsChecklistsScreen`, `StaffScreen`, `StockHistoryScreen`, `StockOperationsScreen`, `StoresScreen` |
|                                      | `createStore`                 |  `POST`  | `/api/v1/stores`                          | `StoresScreen.js`                                                                                                                                                                                                              |
|                                      | `updateStore`                 | `PATCH`  | `/kitchen/stores/${id}`                   | `StoresScreen.js`                                                                                                                                                                                                              |
| **`suppliers.service.js`**           | `fetchSuppliers`              |  `GET`   | `/api/v1/suppliers`                       | `PurchasingScreen.js`, `SuppliersScreen.js`                                                                                                                                                                                    |
|                                      | `fetchSupplierById`           |  `GET`   | Array lookup                              | _(None - uncalled utility)_                                                                                                                                                                                                    |
|                                      | `createSupplier`              |  `POST`  | `/api/v1/suppliers`                       | `SuppliersScreen.js`                                                                                                                                                                                                           |
|                                      | `updateSupplier`              | `PATCH`  | `/kitchen/suppliers/${id}`                | `SuppliersScreen.js`                                                                                                                                                                                                           |

### 3.2 Deep Dive: `catalog.service.js` Anomaly

[`src/services/catalog.service.js`](file:///e:/Macra_Kitchen/macra_frontend/src/services/catalog.service.js) contains 3 functions:

1. `fetchStaff()` -> calls `GET /api/v1/staff`
2. `fetchIssues(status)` -> calls `GET /kitchen/issues?status=...`
3. `createIssue(data)` -> calls `POST /api/v1/issues`

**Import Evidence Across Codebase:**

- `StockOperationsScreen.js` (line 23): `import { fetchStaff } from "../services/catalog.service";`
- `dashboard.service.js` (line 10): `import { fetchIssues } from "./catalog.service";`
- `createIssue` is imported by **0 files**.

**Conflicting Route Analysis:**

- In `staff.service.js`, `fetchStaff()` calls `GET /kitchen/staff${qs}`.
- In `catalog.service.js`, `fetchStaff()` calls `GET /api/v1/staff`.
- Both functions hit different URLs on the backend. Under Rule 4 & 6 ("Do not change backend contracts"), we must **not** merge or alter these paths without explicit confirmation of backend route equivalence. We propose keeping the endpoint calls identical during Phase 5/6, centralizing them in `endpoints.js`, and recording the discrepancy in `docs/refactor/BACKEND_NOTES.md`.

---

## 4. Dead Code & Redundancy Registry

| File / Dependency                                                                                              |  Lines  | Status                           | Concrete Evidence                                                                                                                                                                | Proposed Action (Phase 5/6)                                                                                                           |
| :------------------------------------------------------------------------------------------------------------- | :-----: | :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| [`src/data/mockKitchenData.js`](file:///e:/Macra_Kitchen/macra_frontend/src/data/mockKitchenData.js)           | **652** | **100% Unused / Dead Code**      | Grep of entire codebase shows **0 imports** across all `.js` files. `mock-dispatch.js` uses an internal inline `mockStore` and does not import this file.                        | Move to `tests/fixtures/mockKitchenData.fixture.js` to serve as golden test fixtures in Phase 2; do not bundle into production build. |
| [`src/screens/PlaceholderScreen.js`](file:///e:/Macra_Kitchen/macra_frontend/src/screens/PlaceholderScreen.js) | **185** | **Dead Import / Never Rendered** | Imported in `AppShell.js` line 35, but missing from the conditional module rendering block (lines 285–391). If an unknown module ID is passed, a blank canvas is rendered today. | Remove unused import in `AppShell.js`. Archive file to `tests/fixtures/` or delete in Phase 5 upon explicit approval.                 |
| `expo-status-bar` (in `package.json`)                                                                          |    -    | **Unused Dependency**            | Imported in **0 files** across `src/` and `App.js`. `react-native`'s native `StatusBar` is used exclusively.                                                                     | Remove from `package.json` in Phase 6 after web/native build validation proves it is safe.                                            |
| `@expo/metro-runtime` (in `package.json`)                                                                      |    -    | **Required by Expo Web**         | No direct source imports, but required under the hood by Expo CLI for Metro web development runtime.                                                                             | **Keep in `package.json`** to avoid breaking Web bundling.                                                                            |
| `catalog.service.js:createIssue`                                                                               |    6    | **Unused Export**                | Exported function is imported by **0 files**.                                                                                                                                    | Retain until Phase 6 service consolidation; then remove or document.                                                                  |

---

## 5. Target Folder Tree & Migration Map

### 5.1 Target Architecture (`macra_frontend/`)

```
macra_frontend/
├── .github/
│   └── workflows/
│       └── ci.yml                        # Extended with lint, format, verify, export
├── assets/                               # Static app icons and images
├── docs/                                 # Consolidated documentation home (Phase 3)
│   ├── README.md                         # Documentation Table of Contents
│   ├── architecture/                     # ARCHITECTURE.md, FOLDER_STRUCTURE.md, DESIGN_SYSTEM.md, API_CONTRACT.md, ENVIRONMENT.md
│   ├── modules/                          # dashboard.md, kitchen-production.md, operations-compliance.md, staff-assignments.md, stores-inventory.md
│   ├── audits/                           # Renamed existing audit reports
│   ├── guides/                           # CONTRIBUTING.md, TESTING.md, TROUBLESHOOTING.md
│   └── refactor/                         # AUDIT.md, BASELINE.md, BACKEND_NOTES.md, KNOWN_ISSUES.md, REFACTOR_REPORT.md
├── scripts/                              # check-endpoints.js, check-styles.js
├── tests/                                # Test fixtures, golden snapshots, helpers
│   ├── fixtures/
│   ├── golden/
│   └── helpers/
├── src/
│   ├── app/                              # Top-level shell & navigation module definition
│   │   ├── navigation/
│   │   │   └── modules.js                # Verbatim module ID, title, and icon definitions
│   │   └── AppShell.js                   # Layout container with sidebar, header, and drawer
│   ├── components/
│   │   ├── ui/                           # Shared design system primitives (Block/Modifier/State)
│   │   │   ├── Button/                   # Button.js, Button.styles.js, index.js
│   │   │   ├── Card/                     # Card.js, Card.styles.js, index.js
│   │   │   ├── Badge/                    # Badge.js, Badge.styles.js, index.js
│   │   │   ├── DataTable/                # DataTable.js, DataTable.styles.js, index.js
│   │   │   ├── Input/                    # Input.js, Input.styles.js, index.js
│   │   │   ├── Modal/                    # Modal.js, Modal.styles.js, index.js
│   │   │   ├── EmptyState/               # EmptyState.js, EmptyState.styles.js, index.js
│   │   │   ├── LoadingState/             # LoadingState.js, LoadingState.styles.js, index.js
│   │   │   ├── HealthMeter/              # HealthMeter.js, HealthMeter.styles.js, index.js
│   │   │   ├── SummaryCard/              # SummaryCard.js, SummaryCard.styles.js, index.js
│   │   │   ├── SectionHeading/           # SectionHeading.js, SectionHeading.styles.js, index.js
│   │   │   └── Icon/                     # Icon.js, index.js
│   │   ├── layout/                       # Header.js, Sidebar.js, MobileDrawer.js
│   │   └── overlays/                     # SettingsModal.js, HelpModal.js
│   ├── features/                         # Feature-based domain modules
│   │   ├── auth/                         # LoginScreen, PasswordForm, OtpForm, useLoginFlow
│   │   ├── dashboard/                    # DashboardScreen, HealthSection, QuickActions, useDashboard
│   │   ├── stores/                       # StoresScreen, StoreCards, StoreModal, useStores
│   │   ├── inventory/                    # InventoryScreen, CatalogTable, StockModal, useInventory
│   │   ├── stock-operations/             # StockOperationsScreen, ReceiptForm, WastageForm, useStockOps
│   │   ├── stock-history/                # StockHistoryScreen, MovementTable, Filters, useMovements
│   │   ├── staff/                        # StaffScreen, DirectoryTable, PermissionModal, useStaff
│   │   ├── suppliers/                    # SuppliersScreen, SupplierTable, SupplierModal, useSuppliers
│   │   ├── purchasing/                   # PurchasingScreen, POTable, PODraftModal, usePurchasing
│   │   ├── recipes/                      # RecipesScreen, RecipeCards, RecipeModal, useRecipes
│   │   ├── prepared-components/          # PreparedComponentsScreen, BatchesTable, usePreparedComponents
│   │   ├── kitchen-issues/               # KitchenIssuesScreen, IssueTable, ReportModal, useKitchenIssues
│   │   ├── sops-checklists/              # SOPsChecklistsScreen, TaskList, ExecuteModal, useSOPs
│   │   └── reports/                      # ReportsScreen, WastageView, VarianceView, useReports
│   ├── services/
│   │   ├── api/                          # api-client.js, endpoints.js
│   │   ├── mock/                         # mock-dispatch.js
│   │   └── *.service.js                  # Domain services (auth, inventory, purchasing, etc.)
│   ├── theme/
│   │   ├── colors.js                     # Tokenized brand & semantic colors
│   │   ├── typography.js                 # Font sizes, font weights, line heights, text variants
│   │   ├── spacing.js                    # Spacing tokens (xs, sm, md, lg, xl, xxl)
│   │   ├── radius.js                     # Border radius tokens
│   │   ├── shadows.js                    # Cross-platform elevation & shadows
│   │   ├── zIndex.js                     # Modal, drawer, header z-index layers
│   │   ├── breakpoints.js                # Desktop width (992px)
│   │   ├── web/                          # injectGlobalStyles.js (CSS resets, scrollbars)
│   │   └── index.js                      # Centralized theme re-export
│   ├── utils/                            # logger.js, shared pure helpers
│   └── config/                           # api.js
├── App.js
├── app.json
├── package.json
├── jsconfig.json                         # Path aliases (@/components, @/features, etc.)
├── .env.example
├── .nvmrc                                # Pinned Node LTS (22.13.0)
├── .editorconfig
└── README.md
```

### 5.2 Concrete File Migration Map

| Current Path                              | Target Path                                                    | Refactoring Action                                                         |
| :---------------------------------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------- |
| `src/screens/StockHistoryScreen.js`       | `src/features/stock-history/StockHistoryScreen.js`             | Pilot screen. Decompose into components, hook, and styles.                 |
| `src/screens/StoresScreen.js`             | `src/features/stores/StoresScreen.js`                          | Decompose store modals and card grid.                                      |
| `src/screens/SuppliersScreen.js`          | `src/features/suppliers/SuppliersScreen.js`                    | Decompose supplier table and form modal.                                   |
| `src/screens/InventoryScreen.js`          | `src/features/inventory/InventoryScreen.js`                    | Decompose catalog table and stock adjustment modal.                        |
| `src/screens/StockOperationsScreen.js`    | `src/features/stock-operations/StockOperationsScreen.js`       | Decompose 4 operation sub-forms (Receipt, Consumption, Waste, Adjustment). |
| `src/screens/DashboardScreen.js`          | `src/features/dashboard/DashboardScreen.js`                    | Decompose health score card, alerts, and quick actions.                    |
| `src/screens/RecipesScreen.js`            | `src/features/recipes/RecipesScreen.js`                        | Decompose recipe card grid, BOM form, and detail view.                     |
| `src/screens/KitchenIssuesScreen.js`      | `src/features/kitchen-issues/KitchenIssuesScreen.js`           | Decompose ticket list, report modal, and resolution sheet.                 |
| `src/screens/ReportsScreen.js`            | `src/features/reports/ReportsScreen.js`                        | Decompose wastage, variance, and comparison views.                         |
| `src/screens/PreparedComponentsScreen.js` | `src/features/prepared-components/PreparedComponentsScreen.js` | Decompose components table and batch tracking dialogs.                     |
| `src/screens/SOPsChecklistsScreen.js`     | `src/features/sops-checklists/SOPsChecklistsScreen.js`         | Decompose SOP list, task list, and task execution modal.                   |
| `src/screens/PurchasingScreen.js`         | `src/features/purchasing/PurchasingScreen.js`                  | Decompose PO table, draft builder modal, and receipt modal.                |
| `src/screens/StaffScreen.js`              | `src/features/staff/StaffScreen.js`                            | Decompose directory, store assignments, and permission sheet.              |
| `src/screens/LoginScreen.js`              | `src/features/auth/LoginScreen.js`                             | Decompose password form, OTP form, and password reset modal.               |
| `src/components/common/Button.js`         | `src/components/ui/Button/Button.js`                           | Standardize to Block/Modifier/State with verbatim styles.                  |
| `src/components/common/Card.js`           | `src/components/ui/Card/Card.js`                               | Standardize variants (`elevated`, `outlined`).                             |
| `src/components/common/Badge.js`          | `src/components/ui/Badge/Badge.js`                             | Standardize status & role pill modifiers.                                  |
| `src/components/common/DataTable.js`      | `src/components/ui/DataTable/DataTable.js`                     | Standardize headers, cells, and responsive scrolling.                      |
| `src/components/common/Modal.js`          | `src/components/ui/Modal/Modal.js`                             | Standardize backdrop, header, and container sizing.                        |
| `src/components/common/EmptyState.js`     | `src/components/ui/EmptyState/EmptyState.js`                   | Standardize icon, title, subtitle, and action button.                      |
| `src/components/common/LoadingState.js`   | `src/components/ui/LoadingState/LoadingState.js`               | Standardize spinner and skeleton sizing.                                   |
| `src/components/common/SettingsModal.js`  | `src/components/overlays/SettingsModal/SettingsModal.js`       | Move to overlays; tokenize 66 hardcoded colors.                            |
| `src/components/common/HelpModal.js`      | `src/components/overlays/HelpModal/HelpModal.js`               | Move to overlays; tokenize 54 hardcoded colors.                            |
| `src/components/layout/AppShell.js`       | `src/app/AppShell.js`                                          | Extract module config into `src/app/navigation/modules.js`.                |
| `src/theme/injectGlobalStyles.js`         | `src/theme/web/injectGlobalStyles.js`                          | Move web-only CSS reset to subfolder.                                      |
| `src/data/mockKitchenData.js`             | `tests/fixtures/mockKitchenData.fixture.js`                    | Relocate dead production code to test fixtures.                            |
| `src/screens/PlaceholderScreen.js`        | `tests/fixtures/PlaceholderScreen.fixture.js`                  | Remove unused import from `AppShell.js` and relocate.                      |

---

## 6. Architectural Questions for Review

Before we proceed to **Phase 2** (Safety Net & Tooling), please confirm your decision on the following items:

1. **`catalog.service.js` Path Discrepancy:**
   - `fetchStaff()` in `catalog.service.js` calls `GET /api/v1/staff`, while `fetchStaff()` in `staff.service.js` calls `GET /kitchen/staff`.
   - **Recommendation:** Keep both endpoints active in `endpoints.js` during the refactor so zero backend contracts change, and document the discrepancy in `docs/refactor/BACKEND_NOTES.md`. Do you approve this approach?

2. **Dead Code Relocation (`mockKitchenData.js` & `PlaceholderScreen.js`):**
   - Rather than deleting `mockKitchenData.js` immediately, we propose moving it to `tests/fixtures/mockKitchenData.fixture.js` where its mock records can supply characterization test data.
   - `PlaceholderScreen.js` will have its unused import removed from `AppShell.js`.
   - Do you approve moving these files to `tests/fixtures/`?

3. **Documentation Layout (`docs/`):**
   - We plan to move all 9 existing `.md` files in `docs/` to clean kebab-case subfolders (e.g. `docs/modules/`, `docs/audits/`) and create an index `docs/README.md`.
   - Root will keep only `README.md` and `AGENTS.md`.
   - Do you approve this documentation hierarchy?

---

### Checkpoint Notice

**Phase 1 is complete.** No source code has been modified. Awaiting your approval of this audit and answers to the 3 questions above to proceed to **Phase 2: Safety Net and Tooling**.
