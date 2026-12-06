# Tallyo — Fast-Food Brand Management & POS Operating System

> **Portfolio Prototype by Sitely Digital Studio**  
> Repository: `https://github.com/hmdLabs786/Tallyo.git`

Tallyo is an enterprise-grade, multi-branch **Quick-Service Restaurant (QSR) & Fast-Food Brand Management + POS Operating System** prototype modeled for a Karachi-based fast-food brand (**HotBites Kitchen**). Built with React, TypeScript, Tailwind CSS v4, Recharts, and Framer Motion, it demonstrates commercial-grade hospitality UX, relational recipe-to-inventory state management, and an API-ready service architecture.

---

## Core Capabilities

- **Brand Overview Dashboard (`/dashboard`)**: Live KPI cards (`Preparing`, `Out for Delivery`, `Delivered & Paid`), Karachi Delivery Tracking map, 12-month `Recharts` capsule Order Trends, Popular Items photo grid, and a real-time Recent Orders feed.
- **Split-Screen POS Register (`/pos`)**: Icon-led category tiles, real dish photography (`FoodPhoto` with keyword fallback), automatic **Out of Stock** disabling when recipe ingredients hit `0`, modifier/notes quick-picker, `Cash` / `Card` / `Raast / QR` / `COD` checkout, and live Change Due calculator.
- **80mm Thermal Receipt Printing**: Scoped `@media print` CSS ensures clicking **Print Thermal Receipt** prints only the 80mm monospaced receipt.
- **Orders & Kitchen Display Queue (`/orders`)**: Segmented status tabs (`All Active`, `Preparing`, `Ready`, `Completed`, `Cancelled`) with one-click **Mark Ready**, **Mark Completed**, **Reprint Receipt**, and **Cancel** actions.
- **Menu & Recipe Engineering (`/menu`)**: Full dish CRUD, preset food photo picker, interactive **Recipe Ingredient Mapper** with live **Food Cost (PKR)** and **Gross Margin %** calculation, and instant `Available / Paused` toggles.
- **Stock & Suppliers (`/inventory`)**: Stock valuation KPIs, visual stock level bars, quick `+ Restock` modal (`+10`, `+25`, `+50`), ingredient CRUD, and **Export Stock CSV**.
- **Staff & Shifts (`/staff`)**: Role & shift filters, click-to-reveal 4-digit POS PINs, shift status toggles, and staff CRUD.
- **Sales & Food Cost Reports (`/reports`)**: Order Type & Payment Method filters, Payment Method Donut & Category Revenue vs. Food Cost charts, Menu Profitability table, and CSV exports.
- **Brand & Receipt Settings (`/settings`)**: Live 80mm thermal receipt preview that updates in real time as Brand Name, NTN/STRN, GST %, and Receipt Footer are edited.

---

## Architecture & Backend Readiness

Tallyo is structured around a decoupled, async-compatible service layer (`src/services/`) and relational state provider (`src/context/DataContext.tsx`):

- **`src/services/storageService.ts`**: Versioned `localStorage` persistence (`tallyo_qsr_db_v2`) with simulated network latency (`withLatency`) and automatic `ActivityLog` appending.
- **Relational Stock Deduction**: Calling `posService.createOrder()` atomically deducts `quantityRequired * orderItem.quantity` from every linked `InventoryItem.currentStock` (clamped at `0`).
- **API Swap Path**: Because all UI components consume async `Promise<T>` methods from `DataContext`, `localStorage` can be replaced with a Node/Express/PostgreSQL or Supabase REST/RPC backend without refactoring any React views.

---

## Role-Based Access Control (RBAC) Matrix

| Module / Route | Admin (Owner) | Manager | Cashier (POS) |
| :--- | :---: | :---: | :---: |
| Brand Overview (`/dashboard`) | ✅ | ✅ | ❌ |
| POS Register (`/pos`) | ✅ | ✅ | ✅ |
| Orders & Kitchen (`/orders`) | ✅ | ✅ | ✅ |
| Menu & Recipes (`/menu`) | ✅ | ✅ | ❌ |
| Stock & Suppliers (`/inventory`) | ✅ | ✅ | ❌ |
| Sales Reports (`/reports`) | ✅ | ✅ | ❌ |
| Staff & Shifts (`/staff`) | ✅ | ❌ | ❌ |
| Brand Settings (`/settings`) | ✅ | ❌ | ❌ |

> **Security Note**: Client-side role simulation (`AuthContext` + `RoleGuard`) is strictly for portfolio demonstration. In a production deployment, authentication and RBAC must be enforced server-side via verified JWTs / HTTP-only session cookies and API-level authorization middleware.

---

## Tech Stack & Local Setup

- **Framework**: React 19 + TypeScript + Vite 8
- **Styling**: Tailwind CSS v4 (`Plus Jakarta Sans`, `Space Grotesk`, `JetBrains Mono`)
- **Charts & Motion**: Recharts 3, Framer Motion, Lucide React

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check & build for production
npm run build
```
