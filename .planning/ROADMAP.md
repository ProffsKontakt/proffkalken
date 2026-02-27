# Roadmap: Solcellskalkylator

## Overview

From zero to a production-ready internal calculator where salespeople create solar/battery quotes with automatic green tech deductions and commission visibility, while admins manage the full pricing chain and push data to Pipedrive. Six phases: foundation (auth + roles), product/installer management (admin CRUD), calculator engine (core pricing workflow), green tech deduction (Skatteverket compliance), commission calculator (salesperson incentive layer), and finally CRM integration + dashboard.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation** - Auth, roles, database schema, and project scaffolding with server-side role enforcement
- [ ] **Phase 2: Product & Installer Management** - Admin CRUD for products, installers, and pricing chain
- [ ] **Phase 3: Calculator Engine** - Core salesperson workflow: product selection, pricing, roof type, solar config, customer type
- [ ] **Phase 4: Green Tech Deduction** - Automatic green tech calculations per Skatteverket rules with conditional logic
- [ ] **Phase 5: Commission Calculator** - Real-time commission visibility for salespeople with both provision models
- [ ] **Phase 6: Pipedrive Integration & Dashboard** - CRM push and overview dashboards for admins and salespeople

## Phase Details

### Phase 1: Foundation
**Goal**: Users can securely log in with role-based access where admins see full pricing data and salespeople never see margins -- enforced at every layer
**Depends on**: Nothing (first phase)
**Requirements**: AUTH-01, AUTH-02, AUTH-03, ROLE-01, ROLE-02, ROLE-03
**Success Criteria** (what must be TRUE):
  1. User can log in with email/password and is redirected to the correct role-based view
  2. User session persists across page reloads without re-authentication
  3. User can log out from any page and is returned to login
  4. Admin user sees margin/cost data in the UI that a salesperson user does not
  5. API responses contain no sensitive pricing fields when requested by a salesperson account (verified via browser network tab)
**Plans**: 4 plans

Plans:
- [x] 01-01-PLAN.md — Project scaffolding, database schema, RLS policies, Supabase utilities
- [x] 01-02-PLAN.md — Authentication flow (login page, server actions, session persistence)
- [ ] 01-03-PLAN.md — App shell with responsive sidebar, theme toggle, role-based navigation
- [ ] 01-04-PLAN.md — Admin user management, login audit, end-to-end role verification

### Phase 2: Product & Installer Management
**Goal**: Admins can fully manage the product catalog, installers, and the complete pricing chain (purchase price, installer fee, PK markup, customer price) -- the data foundation all calculations depend on
**Depends on**: Phase 1
**Requirements**: PROD-01, PROD-02, PROD-03, INST-01, INST-02, INST-03, ADMIN-01, ADMIN-02, ADMIN-03, ADMIN-04
**Success Criteria** (what must be TRUE):
  1. Admin can create, edit, and delete products across all types (batteries, panels, inverters, smart meters, cabling, mounting systems, extras)
  2. Admin can create and manage installers with name, contact, and fee structure
  3. Admin can set different purchase/fee prices per installer for the same product
  4. Admin can configure commission models per salesperson
  5. Each product displays the full pricing chain: purchase price, installer fee, PK markup, customer price (ex moms)
**Plans**: TBD

Plans:
- [ ] 02-01: TBD
- [ ] 02-02: TBD

### Phase 3: Calculator Engine
**Goal**: Salespeople can build a complete solar/battery quote by selecting installer, products, roof type, and customer type -- seeing real-time pricing with ex/ink moms while admins see the same quote with full margin visibility
**Depends on**: Phase 2
**Requirements**: CALC-01, CALC-02, CALC-03, CUST-01, CUST-02, CUST-03, ROOF-01, ROOF-02, SOLAR-01, SOLAR-02
**Success Criteria** (what must be TRUE):
  1. Salesperson can select an installer and pick products, seeing total customer price update in real-time
  2. Prices are displayed both ex moms and ink moms (25%) throughout the calculator
  3. Salesperson can select roof type (tegel, plat, papp etc.) and see mounting cost reflected in total price
  4. Salesperson can configure solar panel count, watt per panel, and inverter -- seeing calculated system size (kWp)
  5. Salesperson selects customer type (private/company); private shows placeholder for green deduction, company shows "moms can be deducted" note
  6. Admin viewing the same quote sees coverage ratio (TB% and TB kr) per product and per total quote
**Plans**: TBD

Plans:
- [ ] 03-01: TBD
- [ ] 03-02: TBD
- [ ] 03-03: TBD

### Phase 4: Green Tech Deduction
**Goal**: Private customers automatically see the correct green tech deduction calculated per Skatteverket 2025 rules, with proper inverter allocation logic and ownership caps
**Depends on**: Phase 3
**Requirements**: GREEN-01, GREEN-02, GREEN-03, GREEN-04
**Success Criteria** (what must be TRUE):
  1. Battery products show 48.5% deduction on total ink moms; solar panel products show 14.55% deduction on total ink moms
  2. In a combo installation (solar + battery), the inverter cost is allocated to the solar panel section (14.55%); in battery-only (microproducer), inverter is allocated to battery section (48.5%)
  3. Deduction is capped at 50,000 kr for 1 owner and 100,000 kr for 2 owners, and the cap is clearly displayed
  4. Quote shows both the deduction amount and the final price after deduction as separate line items
**Plans**: TBD

Plans:
- [ ] 04-01: TBD

### Phase 5: Commission Calculator
**Goal**: Salespeople see exactly how their commission changes in real-time as they adjust customer pricing, with both provision models correctly calculating gross pay including employer fees
**Depends on**: Phase 4
**Requirements**: COMM-01, COMM-02, COMM-03, COMM-04
**Success Criteria** (what must be TRUE):
  1. Salesperson with 100% commission model sees their full commission; salesperson with 50% reduced model (15,000 kr base salary) sees reduced commission
  2. Salesperson can adjust customer price and see commission update in real-time
  3. Commission calculation includes employer fee (31.42%) -- visible in the breakdown
  4. Adjusting customer price by +/-1,000 kr changes gross commission by +/-500 kr (verifiable in UI)
**Plans**: TBD

Plans:
- [ ] 05-01: TBD

### Phase 6: Pipedrive Integration & Dashboard
**Goal**: Completed quotes can be pushed to Pipedrive deals, and both admins and salespeople have overview dashboards showing their relevant metrics
**Depends on**: Phase 5
**Requirements**: PIPE-01, PIPE-02, DASH-01, DASH-02
**Success Criteria** (what must be TRUE):
  1. Salesperson can push a completed quote (product selection, prices, green deduction) to an existing Pipedrive deal
  2. Salesperson can create a new Pipedrive deal directly from the calculator
  3. Admin dashboard shows overview of created quotes, margins across quotes, and pipeline status
  4. Salesperson dashboard shows their own quotes and total earned commission
**Plans**: TBD

Plans:
- [ ] 06-01: TBD
- [ ] 06-02: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 2/4 | In Progress | - |
| 2. Product & Installer Management | 0/? | Not started | - |
| 3. Calculator Engine | 0/? | Not started | - |
| 4. Green Tech Deduction | 0/? | Not started | - |
| 5. Commission Calculator | 0/? | Not started | - |
| 6. Pipedrive & Dashboard | 0/? | Not started | - |
