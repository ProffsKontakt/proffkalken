# Research Summary: Solcellskalkylator

## Stack
**Next.js 15 (App Router) + Supabase (PostgreSQL + Auth) + Tailwind/shadcn/ui + Vercel**

Server Components keep sensitive pricing data server-side. Supabase RLS provides database-level role enforcement. Pipedrive REST API for CRM integration.

## Table Stakes Features
1. Product catalog (batteries, panels, inverters, extras)
2. Real-time pricing calculator with ex/ink moms
3. Automatic green tech deduction (48.5% batteri, 14.55% sol, inverter allocation rules)
4. Role-based access (admin sees margins, salespeople don't)
5. Commission calculator (two models: 100% / 50% reduced)
6. Admin panel for prices, margins, commission rules
7. Roof type affecting installation cost

## Differentiators
- Pipedrive CRM integration
- Quote history and dashboard
- Multi-installer support

## Critical Pitfalls
1. **Data leakage** — Must filter API responses server-side, not just hide in UI
2. **Green tech calculation errors** — Complex conditional rules, test against Excel
3. **Commission rounding** — Use integer math (öre), round only at display
4. **Product configuration complexity** — Guide valid combinations, don't allow free-form
5. **Excel parity** — Every row must match; salespeople will compare

## Architecture Highlights
- Three-layer security: Application → Database RLS → Frontend isolation
- All calculations server-side only
- Separate response types per role (AdminDTO vs SalespersonDTO)

## Suggested Build Order
1. Auth + Database schema
2. Product catalog + Admin CRUD
3. Calculation engine
4. Salesperson calculator UI
5. Green tech deduction
6. Commission calculator
7. Pipedrive integration

---
*Research completed: 2026-02-27*
