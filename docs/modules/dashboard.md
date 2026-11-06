# Macra Kitchen — Dashboard & Frontend Foundation Documentation

Welcome to the **Macra Kitchen** frontend management console. This document outlines the architecture, design tokens, component library, navigation hierarchy, mock data services, and backend schema alignment for the dashboard foundation.

---

## 1. Project Overview

- **Framework**: React Native + Expo Web (SDK 57)
- **Language**: JavaScript (ES6+ / React 19)
- **Styling**: Vanilla React Native `StyleSheet` with centralized design tokens
- **Visual Direction**: Clean Enterprise SaaS UI (White, Enterprise Blue, and Dark Navy)
- **Data Mode**: Self-contained mock data layer aligned 100% with the backend Prisma schema

---

## 2. Design System & Tokens

All design tokens are centralized in [`src/theme/`](./src/theme/) to ensure visual consistency across future kitchen modules.

### 2.1 Color Palette ([`src/theme/colors.js`](./src/theme/colors.js))

| Token                  | Hex Value | Role & Usage                                                      |
| ---------------------- | --------- | ----------------------------------------------------------------- |
| **Primary Action**     | `#2563EB` | Primary buttons, active navigation, links, focus rings            |
| **Primary Light**      | `#EFF6FF` | Active navigation pill background, selected chips                 |
| **Primary Border**     | `#BFDBFE` | Active element borders                                            |
| **Dark Navy Text**     | `#172B4D` | Headings, primary titles, high-contrast labels                    |
| **Secondary Text**     | `#64748B` | Subtitles, descriptions, inactive navigation labels               |
| **Muted Text**         | `#94A3B8` | Table column headers, breadcrumbs, timestamps                     |
| **Page Background**    | `#F5F7FB` | Neutral canvas background                                         |
| **Sidebar Background** | `#F8FAFC` | Light, crisp enterprise sidebar background                        |
| **Card Surface**       | `#FFFFFF` | Cards, tables, and top header bar                                 |
| **Border / Divider**   | `#E2E8F0` | Structural 1px card and table dividers                            |
| **Subtle Border**      | `#F1F5F9` | Inner row dividers                                                |
| **Success Status**     | `#16A34A` | Healthy stock balances, live sync indicator                       |
| **Warning Status**     | `#D97706` | Low-stock alerts, non-critical bottlenecks                        |
| **Critical / Danger**  | `#DC2626` | Batches expiring within 24h, equipment faults, critical shortages |

### 2.2 Typography Scale ([`src/theme/typography.js`](./src/theme/typography.js))

- **Font Family**: Inter, with seamless system fallbacks (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`)
- **Font Weights**:
  - `400`: Body copy and table descriptions
  - `500`: Input labels and badges
  - `600`: Section headings, active tabs, and table titles
  - `700`: Page titles and brand typography
- **Tabular Numerals**: Metrics and table quantities employ `fontVariant: ['tabular-nums']` to prevent layout shifts.

### 2.3 Sizing & Spacing ([`src/theme/spacing.js`](./src/theme/spacing.js))

- **Radius**: `4px` (tags/pills), `6px` (buttons/inputs), `8px` (cards/tables)
- **Control Heights**: `30px` (sm), `36px` (md), `42px` (lg)
- **Responsive Breakpoints**:
  - Mobile: `< 768px`
  - Tablet: `768px - 991px`
  - Desktop: `≥ 992px`

---

## 3. Application Architecture

```
macra_frontend/
├── App.js                                    # Clean root application entry point
├── DASHBOARD.md                              # This documentation file
└── src/
    ├── theme/
    │   ├── colors.js                         # Enterprise color palette and shadow definitions
    │   ├── typography.js                     # Unified typography scale and weights
    │   └── spacing.js                        # Layout, radius, and responsive breakpoint tokens
    ├── data/
    │   └── mockKitchenData.js                # Schema-aligned mock data module
    ├── services/
    │   └── dashboardService.js               # Decoupled data access service & metric computation
    ├── components/
    │   ├── common/
    │   │   ├── Badge.js                      # Semantic status pills (success, warning, danger, info)
    │   │   ├── Button.js                     # Enterprise buttons with hover/pressed states
    │   │   ├── Card.js                       # White rounded cards with subtle borders
    │   │   ├── SummaryCard.js                # Metric KPI card with tabular numerals and neutral icons
    │   │   ├── SectionHeading.js             # Typography-aligned section titles and action slots
    │   │   ├── HealthMeter.js                # Stock health % progress tracks
    │   │   ├── DataTable.js                  # Responsive data table with mobile card adapter
    │   │   ├── EmptyState.js                 # Fallback empty views
    │   │   ├── LoadingState.js               # Activity indicator feedback
    │   │   ├── Icon.js                       # Feather/Lucide style vector line outline icons
    │   │   └── Modal.js                      # Accessible action dialogs with dark backdrops
    │   └── layout/
    │       ├── AppShell.js                   # Responsive shell orchestrator
    │       ├── Sidebar.js                    # Light enterprise sidebar with 6 navigation categories
    │       ├── Header.js                     # Compact top bar with location switcher & quick actions
    │       └── MobileDrawer.js               # Off-canvas navigation drawer for small viewports
    └── screens/
        ├── DashboardScreen.js                # Complete Operations Dashboard
        └── PlaceholderScreen.js              # Phase 2 module placeholder screen
```

---

## 4. Navigation Hierarchy & Modules

All 13 required navigation routes are categorized into 6 operational groups in [`src/components/layout/Sidebar.js`](./src/components/layout/Sidebar.js):

| Group                       | Route Title         | Module ID             | Status     | Planned Backend Integration                            |
| --------------------------- | ------------------- | --------------------- | ---------- | ------------------------------------------------------ |
| **Overview**                | Dashboard           | `dashboard`           | **Active** | Aggregated operational metrics                         |
| **Stores & Inventory**      | Kitchens / Stores   | `kitchens`            | _Phase 2_  | `DarkStore`, `StaffStoreAssignment`                    |
|                             | Inventory           | `inventory`           | _Phase 2_  | `InventoryItem`, `StoreInventory`                      |
|                             | Stock Operations    | `stock-operations`    | _Phase 2_  | `StockMovement`, `InventoryBatch`                      |
|                             | Stock History       | `stock-history`       | _Phase 2_  | `StockMovement` immutable audit trail                  |
| **Procurement & People**    | Staff & Assignments | `staff`               | _Phase 2_  | `KitchenStaff`, `StaffStoreAssignment`                 |
|                             | Suppliers           | `suppliers`           | _Phase 2_  | `Supplier`, `SupplierStoreItem`                        |
|                             | Purchasing          | `purchasing`          | _Phase 2_  | `PurchaseOrder`, `PurchaseOrderItem`                   |
| **Kitchen Production**      | Recipes             | `recipes`             | _Phase 2_  | `Recipe`, `RecipeIngredient`                           |
|                             | Prepared Components | `prepared-components` | _Phase 2_  | `PreparedComponent`, `PreparedBatch`                   |
| **Operations & Compliance** | Kitchen Issues      | `kitchen-issues`      | _Phase 2_  | `KitchenIssue` (Shortage, Equipment, Quality)          |
|                             | SOPs & Checklists   | `sops-checklists`     | _Phase 2_  | `KitchenSop`, `KitchenSopTask`, `KitchenSopTaskResult` |
| **Reports & Analytics**     | Reports & Alerts    | `reports-alerts`      | _Phase 2_  | Aggregated consumption and variance reports            |

> Any route other than `dashboard` renders [`PlaceholderScreen.js`](./src/screens/PlaceholderScreen.js) with a clear `"Planned Phase 2 · In Development"` badge, detailing target Prisma models and providing a one-click return to the Dashboard.

---

## 5. Dashboard Screen Features

1. **Overview Hero**:
   - Compact `#FFFFFF` card with blue accent indicator, active location tag, and unobtrusive demo-data pill.
2. **Operational Metric Cards (KPIs)**:
   - **Total Ingredients**: 142 items (86 perishable, 56 shelf-stable).
   - **Low Stock Items**: 6-9 items below configured reorder threshold.
   - **Expiring Soon**: 6 batches expiring within 24–72 hours.
   - **Open Issues**: 4 pending equipment or ingredient bottlenecks.
3. **Quick Operational Actions**:
   - _Receive PO Goods_, _Record Prep / Use_, _Report Kitchen Issue_, _Log Spoilage / Wastage_, and _SOP Checklist_.
   - Clicking triggers an interactive demo modal with form preview and toast feedback.
4. **Dark Store Stock-Health Cards**:
   - Real-time stock-health percentages and metadata for 4 locations:
     - `DS000001`: Macra Jubilee Hills (Health: 94%, Manager: Vikram Sen)
     - `DS000002`: Macra Madhapur (Health: 82%, Manager: Ananya Roy)
     - `DS000003`: Macra Gachibowli (Health: 56%, Manager: Rajesh Kumar)
     - `DS000004`: Macra Kondapur Hub (Health: 89%, Manager: Kiranmai V.)
   - Filter Store button enables single-store view filtering across the entire dashboard.
5. **Two-Column Operations Grid**:
   - **Column 1**:
     - _Low Stock Watchlist_: Displays items, on-hand quantity, reorder threshold, and urgency badges.
     - _Expiring Batches_: Displays batch codes, quantities, and countdown indicators.
   - **Column 2**:
     - _Recent Stock Movements_: Live timeline of receipts, consumptions, and wastage.
     - _Open Kitchen Issues_: Displays reported equipment deviations and ingredient shortages.

---

## 6. Iconography Reference

All icons use **crisp stroke-based vector line art** rendered via [`src/components/common/Icon.js`](./src/components/common/Icon.js). Emojis and external font bundles have been removed in favor of native SVG rendering on web.

Available glyphs:

- `grid` / `dashboard`
- `store` / `kitchens`
- `archive` / `inventory`
- `repeat` / `operations`
- `clock` / `history`
- `users` / `staff`
- `truck` / `suppliers`
- `shopping-bag` / `purchasing`
- `book-open` / `recipes`
- `layers` / `prepared`
- `alert-triangle` / `issues`
- `check-square` / `sop`
- `file-text` / `reports`
- `bell`, `refresh`, `menu`, `close`, `search`, `plus`, `check`, `check-circle`, `trash`, `clipboard`, `chevronRight`, `chevronDown`, `info`, `filter`

---

## 7. How to Run Locally

### Development Server

```bash
cd macra_frontend
npm run web
```

The application will launch on `http://localhost:8081`.

### Mobile Previews

```bash
# Android
npm run android

# iOS
npm run ios
```

### Static Web Export & Build Verification

```bash
npx expo export -p web
```

Exports static HTML/JS bundles into `dist/` with zero native dependencies.

---

## 8. Quality Assurance & Verification Summary

| Check                         | Tool                      | Status                                |
| ----------------------------- | ------------------------- | ------------------------------------- |
| **Expo Diagnostics**          | `npx expo-doctor`         | **Passed (20/21)**                    |
| **Syntax Verification**       | `node --check`            | **Passed (0 errors)**                 |
| **Web Bundling**              | `npx expo export -p web`  | **Passed (Exit code 0, 220 modules)** |
| **Desktop Web View (1200px)** | Headless Browser Subagent | **Verified**                          |
| **Mobile Web View (390x844)** | Headless Browser Subagent | **Verified**                          |
