# Macra Kitchen Design System

## 1. Design Philosophy

The Macra Kitchen Global Design System provides a restrained, highly legible enterprise design language tailored for fast-paced commercial kitchens and dark store dispatch hubs.

- **Platform Agnostic:** Runs identically on Web (desktop browser displays), Android (kitchen tablets), and iOS (manager devices).
- **Zero Style Drift:** All raw visual values (colors, spacing, typography, radius, shadows, z-indexes) live exclusively in `src/theme/`.

---

## 2. Token Foundations

### 2.1 Colors (`src/theme/colors.js`)

| Role                  | Token                  | Value     | Intended Usage                                     |
| :-------------------- | :--------------------- | :-------- | :------------------------------------------------- |
| **Brand Primary**     | `COLORS.primary`       | `#2563EB` | Primary buttons, active tabs, focused inputs       |
| **Primary Hover**     | `COLORS.primaryHover`  | `#1D4ED8` | Web hover state on primary actions                 |
| **Primary Active**    | `COLORS.primaryActive` | `#1E40AF` | Pressed state on primary actions                   |
| **Primary Light**     | `COLORS.primaryLight`  | `#EFF6FF` | Tinted pill backgrounds, active row fills          |
| **Text Primary**      | `COLORS.textPrimary`   | `#172B4D` | High-contrast headers, table data, labels          |
| **Text Secondary**    | `COLORS.textSecondary` | `#64748B` | Subheadings, timestamps, secondary badges          |
| **Text Muted**        | `COLORS.textMuted`     | `#94A3B8` | Input placeholders, helper text                    |
| **Background**        | `COLORS.background`    | `#F5F7FB` | Main viewport canvas background                    |
| **Surface**           | `COLORS.surface`       | `#FFFFFF` | Cards, tables, modals, input backgrounds           |
| **Surface Subtle**    | `COLORS.surfaceSubtle` | `#F8FAFC` | Table headers, secondary cards, disabled inputs    |
| **Border**            | `COLORS.border`        | `#E2E8F0` | Default card borders, dividers, inputs             |
| **Success**           | `COLORS.success`       | `#16A34A` | Healthy stock, completed tasks, received POs       |
| **Warning**           | `COLORS.warning`       | `#D97706` | Low stock, partial receipts, pending checks        |
| **Danger / Critical** | `COLORS.danger`        | `#DC2626` | Wastage, out-of-stock, overdue SOPs, cancellations |

### 2.2 Spacing (`src/theme/spacing.js`)

```javascript
SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  // Exact off-scale tokens: 1, 6, 10, 14, 18, 28, 36, 40, 48
};
```

### 2.3 Border Radius (`src/theme/radius.js`)

```javascript
RADIUS = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  xxl: 16,
  full: 9999,
};
```

### 2.4 Typography (`src/theme/typography.js`)

| Style Variant  | Size    | Weight         | Line Height | Usage                               |
| :------------- | :------ | :------------- | :---------- | :---------------------------------- |
| `h1` / `h2`    | 24 / 20 | Bold (700)     | 30 / 26     | Main page titles                    |
| `sectionTitle` | 15      | Semibold (600) | 22          | Section headers, card groups        |
| `cardTitle`    | 14      | Semibold (600) | 20          | Metric cards, sub-panels            |
| `body`         | 13      | Regular (400)  | 18          | Table cells, descriptive body text  |
| `bodySmall`    | 12      | Regular (400)  | 16          | Secondary list rows, compact tables |
| `label`        | 12      | Medium (500)   | 16          | Form input labels, badge labels     |
| `caption`      | 11      | Medium (500)   | 14          | Timestamps, metadata, small badges  |

---

## 3. Component Architecture: Block / Modifier / State

Every shared UI component in `src/components/ui/` follows the **BMS pattern**:

1. **Block (Base):** Defined in `<Component>.styles.js` for layout, padding, and core geometry.
2. **Modifier (Variants):** Selected via `variant` and `size` props (e.g. `variant="primary|secondary|outline|ghost|danger"`).
3. **State (Interactions):** Dynamically computed for `hovered` (web), `pressed` (touch), `focused`, `disabled`, and `loading`.

---

## 4. Dos and Don'ts

### DO:

- Always import styling tokens from `src/theme/`.
- Use the shared primitives from `src/components/ui/` (`Button`, `Card`, `Badge`, `Input`, `DataTable`).
- Keep style definitions in separate `.styles.js` files adjacent to components.
- Rely on `getIsDesktop(width)` or `BREAKPOINTS.desktop` for 992px responsive layout switching.

### DON'T:

- **Never** write raw hex colors (e.g. `#2563EB`) inside feature screens or components.
- **Never** use inline styles (`style={{ margin: 10 }}`) for static styling.
- **Never** round or approximate colors or spacing values. Always use the exact token.
