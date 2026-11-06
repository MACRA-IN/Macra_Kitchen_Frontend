# Macra Kitchen Frontend — Baseline System State

This document captures the exact system baseline, environment configuration, dependency health, and pre-existing codebase conditions of the Macra Kitchen Frontend (`macra_frontend`) recorded during **Phase 1** (Audit & Plan) on branch `refactor/kitchen-frontend-structure` before any code changes.

---

## 1. Environment & Engine Specifications

| Metric / Tool            | Current Value         | Target Requirement / Constraint                                                        |
| :----------------------- | :-------------------- | :------------------------------------------------------------------------------------- |
| **Current Node Runtime** | `v24.11.0`            | `react-native` engine constraint: `^20.19.4 \|\| ^22.13.0 \|\| ^24.3.0 \|\| >= 25.0.0` |
| **Target LTS Version**   | Node `22.13.0`        | Matches GitHub Actions CI (`.github/workflows/ci.yml`: `node-version: 22`)             |
| **Package Manager**      | `npm` v11.11.0        | Lockfile format v3 (`package-lock.json`)                                               |
| **Expo SDK**             | `~57.0.29`            | Pinned. Breaking changes across SDKs; strict rule: do not upgrade SDK or RN.           |
| **React Native**         | `0.86.3`              | Pinned.                                                                                |
| **React / React DOM**    | `19.2.3`              | Pinned.                                                                                |
| **Language Target**      | JavaScript ES6+ (JSX) | Plain JavaScript. No TypeScript.                                                       |

---

## 2. Git & Repository Status

- **Repository Remote:** `https://github.com/MACRA-IN/Macra_Kitchen_Module.git`
- **Base Branch:** `develop` (Clean, commit `3172e98`)
- **Refactor Working Branch:** `refactor/kitchen-frontend-structure`
- **Secret Isolation (`.gitignore`):** Verified. `.env` and `.env.*` are ignored; only `.env.example` is tracked.

---

## 3. Dependency Clean Install (`npm ci`)

- **Execution:** `npm ci`
- **Result:** **Success (Exit code 0)**.
- **Audit:** 486 packages installed in 19 seconds. Audited 487 packages.

---

## 4. Expo Diagnostics (`npx expo-doctor`)

- **Execution:** `npx expo-doctor`
- **Result:** **20 of 21 checks passed (1 advisory)**.
- **Findings:**
  ```text
  ✖ Check that packages match versions required by installed Expo SDK
  🔧 Patch version mismatches:
     package              expected  found
     @expo/metro-runtime  ~57.0.18  57.0.17
     expo                 ~57.0.32  57.0.29
  ```
- **Decision:** Under the project safety rules ("Never upgrade Expo SDK or React Native"), these patch versions remain pinned and will not be changed.

---

## 5. Web Static Export Baseline (`npx expo export -p web`)

- **Execution:** `npx expo export -p web --output-dir dist`
- **Result:** **Success (Exit code 0)**.
- **Compilation Metrics:**
  - Bundled 337 modules in `9,909ms`.
- **Artifact Footprint:**
  - `_expo/static/js/web/index-*.js`: `981 KB`
  - `_expo/static/js/web/SecureStore-*.js`: `2.4 KB`
  - Static web assets: `favicon.ico` (15 KB), `index.html` (1.2 KB), `metadata.json` (49 B).

---

## 6. Pre-Existing Codebase Anomalies & Technical Debt

Before any refactoring begins, the following pre-existing flaws are catalogued and verified:

1. **Zero Automated Tests:** 0 unit tests, 0 integration tests, 0 render tests. No test runner is installed.
2. **Missing Quality Tooling:** No ESLint configuration (`.eslintrc` missing), no Prettier configuration, no Husky pre-commit hooks.
3. **Dead Code (Unused Files):**
   - [`src/data/mockKitchenData.js`](file:///e:/Macra_Kitchen/macra_frontend/src/data/mockKitchenData.js): 652 lines of rich mock data is 100% unimported and dead code.
   - [`src/screens/PlaceholderScreen.js`](file:///e:/Macra_Kitchen/macra_frontend/src/screens/PlaceholderScreen.js): 185 lines. Imported in `AppShell.js`, but never rendered in the active module switch block.
4. **Service Route Inconsistency & Duplication:**
   - `/api/v1/...` and `/kitchen/...` prefixes are mixed haphazardly across services.
   - [`src/services/catalog.service.js`](file:///e:/Macra_Kitchen/macra_frontend/src/services/catalog.service.js) duplicates `fetchStaff` and `fetchIssues` from other services using conflicting route endpoints.
5. **Cosmetic Placeholders in Settings:**
   - Audio alerts and push notification switches in [`SettingsModal.js`](file:///e:/Macra_Kitchen/macra_frontend/src/components/common/SettingsModal.js) are visual-only toggles (`expo-notifications` and `expo-av` are not installed).
6. **Hardcoded Styling & Inline Styles:**
   - 277 hardcoded color literals bypass [`src/theme/colors.js`](file:///e:/Macra_Kitchen/macra_frontend/src/theme/colors.js).
   - 64 inline `style={{ ... }}` blocks scattered across components.
   - 28 active `console.*` calls in production screen code.
