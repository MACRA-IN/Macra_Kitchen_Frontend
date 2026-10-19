# Macra Kitchen — Frontend Application

Production-ready kitchen and inventory management frontend built with **React Native**, **Expo (v57)**, and **React for Web**. Backed by the live PostgreSQL database via the Express & Prisma Macra backend.

---

## Quick Start for Developers

### 1. Clone the Integration Branch (`develop`)

```bash
git clone -b develop https://github.com/MACRA-IN/Macra_Kitchen_Module.git
cd Macra_Kitchen_Module
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Backend API Connection

The application is configured to connect to the Macra backend API at:
```text
http://127.0.0.1:3000
```

To point to a different backend host or cloud instance, create a `.env` file or export `EXPO_PUBLIC_API_URL`:
```bash
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Ensure the Macra backend daemon is running:
```bash
# In your local macra_backend repository:
npm install
node src/server.js
```

### 4. Run the Development Server

For Web (recommended for desktop kitchen management):
```bash
npm run web
```
This opens the app in your default browser at `http://localhost:8081`.

For Mobile / Simulator:
```bash
npm start
```
Scan the QR code with the Expo Go app (Android/iOS) or press `a` for Android Emulator / `i` for iOS Simulator.

### 5. Production Web Build

To compile the optimized web static bundle:
```bash
npx expo export -p web
```
Output artifacts are saved to `dist/`.

---

## Available Modules (Live Database Connected)

| Module | Route / Key | Features |
| :--- | :--- | :--- |
| **Executive Dashboard** | `dashboard` | Aggregated live metrics: Total Inventory Value, Active Stock Items, Low-Stock Warnings, Critical Incidents, Real-time store inventory summary table. |
| **Kitchens / Dark Stores** | `kitchens` | Store locations, operational status indicators, store managers, contact details, store edit/create modal. |
| **Inventory & Catalog** | `inventory` | Master catalog tracking, multi-store physical balances, unit quantities, low-stock threshold triggers, multi-store filtering. |
| **Stock Operations** | `stock-operations` | Immutable ledger mutations: **Receipt** (Purchase Inflow), **Transfer** (Inter-Kitchen), **Adjustment** (Cycle Counts), **Issue** (Kitchen Usage), and **Waste** (Spoilage logging). |
| **Stock History** | `stock-history` | Comprehensive audit trail of every stock movement, delta quantity, ledger reference codes, and timestamps. |

---

## Repository Branching Strategy

- **`develop`**: The primary integration branch containing all fully developed and verified modules. All teammates should clone or pull from this branch to work with the complete integrated app.
- **`feature/dashboard`**: Scoped strictly to the Executive Dashboard screen and live metrics aggregation service.
- **`feature/kitchens-stores`**: Scoped to Kitchen and Dark Store location management.
- **`feature/inventory`**: Scoped to the master inventory catalog and store balances.
- **`feature/stock-operations`**: Scoped to stock ledger mutation operations.
- **`feature/stock-history`**: Scoped to the immutable stock movement audit ledger.

---

## Tech Stack

- **Framework:** React Native + Expo (SDK 57)
- **Web Rendering:** `react-native-web` (v0.21.2)
- **Styling:** Custom theme token design system (`src/theme/colors.js`, `spacing.js`, `typography.js`)
- **Icons:** Custom vector SVG icon primitives (`src/components/common/Icon.js`)
- **Architecture:** Zero-mock runtime data; 100% live PostgreSQL Neon DB queries through Express + Prisma backend.
