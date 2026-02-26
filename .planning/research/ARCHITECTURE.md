# Architecture Research: Solcellskalkylator

## System Overview

```
┌─────────────────────────────────────────────────┐
│                   Frontend                        │
│  Next.js App Router (React Server Components)     │
│                                                   │
│  ┌──────────────┐  ┌──────────────┐              │
│  │ Salesperson   │  │   Admin      │              │
│  │ Calculator    │  │   Panel      │              │
│  │ (filtered)    │  │   (full)     │              │
│  └──────┬───────┘  └──────┬───────┘              │
└─────────┼──────────────────┼──────────────────────┘
          │                  │
          ▼                  ▼
┌─────────────────────────────────────────────────┐
│              API Layer (Next.js API Routes)        │
│                                                   │
│  ┌─────────────────────────────────────────┐     │
│  │         Role-Based Data Filter           │     │
│  │  Admin → full pricing chain              │     │
│  │  Salesperson → customer prices only      │     │
│  └─────────────────────────────────────────┘     │
│                                                   │
│  ┌──────────────┐  ┌──────────────┐              │
│  │ Calculation   │  │  Pipedrive   │              │
│  │ Engine        │  │  Integration │              │
│  └──────┬───────┘  └──────┬───────┘              │
└─────────┼──────────────────┼──────────────────────┘
          │                  │
          ▼                  ▼
┌──────────────────┐  ┌──────────────────┐
│   PostgreSQL     │  │   Pipedrive API  │
│   (Supabase)     │  │                  │
│                  │  └──────────────────┘
│  - Products      │
│  - Prices (EK)   │
│  - Users/Roles   │
│  - Quotes        │
│  - Config        │
│  └── RLS policies│
└──────────────────┘
```

## Component Boundaries

### 1. Database Layer (PostgreSQL + RLS)
**Owns:** All persistent data — products, prices, users, quotes, configuration
**Security:** Row-Level Security policies enforce that:
- Salesperson queries NEVER return `purchase_price`, `installer_fee`, `margin`, `tb_percent`, `tb_kr` columns
- Admin queries return all columns
- This is the LAST line of defense — even buggy application code can't leak data

**Key tables:**
- `products` — batteries, panels, inverters, extras
- `product_prices` — purchase prices, installer fees, margins (admin-only columns)
- `customer_prices` — computed prices visible to all
- `users` — with role (admin/salesperson) and commission model
- `quotes` — saved calculations
- `roof_types` — with installation cost multipliers
- `green_tech_rules` — deduction percentages and allocation rules

### 2. API Layer (Next.js Server Actions / Route Handlers)
**Owns:** Business logic, calculations, data filtering
**Key responsibility:** NEVER send sensitive data to client

**Endpoints:**
- `GET /api/products` — returns products with role-filtered pricing
- `POST /api/calculate` — accepts product selection, returns calculated prices
- `POST /api/quotes` — save/update quotes
- `GET /api/admin/pricing` — full pricing chain (admin only)
- `PUT /api/admin/products` — update products/prices (admin only)
- `POST /api/pipedrive/push` — push quote data to Pipedrive deal

### 3. Calculation Engine (Server-side only)
**Owns:** All pricing math
**CRITICAL: This runs exclusively on the server**

Calculations:
- Product total (sum of selected products at purchase price)
- Installer fee allocation
- ProffsKontakt margin
- Customer price (ex moms, ink moms)
- Green tech deduction (with inverter allocation logic)
- Commission impact (±500 kr per ±1000 kr customer price change)
- Employer contribution (31.42%)
- TB% and TB kr (admin only)

### 4. Frontend — Salesperson View
**Sees:** Product names, capacities, customer prices (ex/ink moms), green deduction, own commission, pris per kWh
**Does NOT see:** Purchase prices, installer fees, margins, TB

**Key interactions:**
- Select products (battery, inverter, panels, extras)
- Set roof type
- Set number of property owners
- Adjust customer price (slider or input)
- See real-time commission update
- Push to Pipedrive

### 5. Frontend — Admin View
**Sees:** Everything salespeople see PLUS purchase prices, installer fees, margins, TB
**Key interactions:**
- All salesperson features
- Product management (CRUD)
- Price management (purchase prices, fees, margins)
- Commission model configuration
- View all salespeople's quotes

## Data Flow — Salesperson Creates Quote

```
1. Salesperson selects products in UI
2. Client sends product IDs + quantities to /api/calculate
3. Server fetches full pricing from DB (including purchase prices)
4. Server computes all calculations
5. Server filters response — removes purchase_price, margin, tb
6. Server returns: customer_price, green_deduction, commission
7. Client displays filtered data
8. Salesperson adjusts price → repeat steps 2-7
9. Salesperson saves → POST /api/quotes
10. Optional: push to Pipedrive → POST /api/pipedrive/push
```

## Security Architecture

### Three Layers of Defense

1. **Application layer:** API routes check user role before including sensitive fields in response
2. **Database layer:** RLS policies on `product_prices` table prevent salesperson role from querying sensitive columns
3. **Frontend layer:** Admin components are never sent to salesperson clients (React Server Components + conditional rendering)

### What This Prevents

- **API snooping:** Salesperson calls admin endpoint → 403
- **Network tab inspection:** Response never contains purchase prices
- **DOM inspection:** Admin components not rendered
- **Direct DB query:** RLS blocks access at PostgreSQL level

## Suggested Build Order

1. **Auth + Database schema** — Foundation everything depends on
2. **Product catalog + Admin CRUD** — Populate data
3. **Calculation engine** — Core business logic
4. **Salesperson calculator UI** — Primary user-facing feature
5. **Green tech deduction logic** — Complex but critical
6. **Commission calculator** — Depends on pricing being correct
7. **Pipedrive integration** — External integration last

---
*Research completed: 2026-02-27*
