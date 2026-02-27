---
phase: 01-foundation
plan: 01
subsystem: database, auth, infra
tags: [nextjs, supabase, rls, tailwind, shadcn-ui, typescript, middleware]

requires:
  - phase: none
    provides: greenfield project
provides:
  - Next.js 15 project scaffold with App Router and TypeScript
  - Supabase server/client/admin client utilities
  - Full database schema (8 tables, product_type enum, customer_prices view)
  - RLS policies with custom JWT access token hook
  - Auth middleware with token refresh and route protection
  - TypeScript database types and role helpers
  - Solar energy themed color scheme (light/dark)
affects: [01-02, 01-03, 01-04, all-future-phases]

tech-stack:
  added: [next@15, @supabase/supabase-js, @supabase/ssr, next-themes, zod, react-hook-form, shadcn-ui, tailwind-v4]
  patterns: [server-client-admin-supabase-pattern, rls-role-based-policies, cookie-based-auth, ore-integer-pricing]

key-files:
  created:
    - src/lib/supabase/server.ts
    - src/lib/supabase/client.ts
    - src/lib/supabase/admin.ts
    - src/lib/types/database.types.ts
    - src/lib/types/roles.ts
    - src/middleware.ts
    - supabase/migrations/00001_create_schema.sql
    - supabase/migrations/00002_create_rls.sql
    - supabase/seed.sql
    - src/app/layout.tsx
    - src/app/globals.css
  modified: []

key-decisions:
  - "All prices stored as integers in ore (1 kr = 100 ore) to avoid floating-point issues"
  - "Custom access token hook injects user_role into JWT claims for RLS"
  - "product_prices table completely blocked from salesperson access via RLS"
  - "customer_prices view provides salesperson-safe pricing (customer_price only)"
  - "Tailwind v4 @theme directive for color scheme (not tailwind.config.ts)"
  - "Server client uses getAll/setAll cookie pattern (not deprecated get/set/remove)"

patterns-established:
  - "Supabase client pattern: server.ts (SSR with cookies), client.ts (browser), admin.ts (service_role)"
  - "Role extraction: getUserRole() reads from app_metadata.user_role, defaults to saljare"
  - "Middleware pattern: createServerClient → getUser() → redirect logic (no code between client creation and getUser)"
  - "RLS helper: get_user_role() SQL function extracts role from JWT for policy evaluation"

requirements-completed: [AUTH-02, ROLE-01, ROLE-02, ROLE-03]

duration: ~8min
completed: 2026-02-27
---

# Plan 01-01: Project Scaffold & Supabase Foundation Summary

**Next.js 15 scaffold with Supabase, 8-table schema with 35 RLS policies, custom JWT access token hook, and three-tier client utilities (server/browser/admin)**

## Performance

- **Duration:** ~8 min
- **Tasks:** 4 (3 auto + 1 human-verify)
- **Files created:** 25+

## Accomplishments
- Complete Next.js 15 project with App Router, TypeScript, Tailwind v4, shadcn/ui (12 components)
- Full database schema: profiles, products, product_prices, installers, roof_types, green_tech_rules, quotes, quote_items
- 35 RLS policies enforcing admin/salesperson separation at database level
- Custom access token hook injecting user_role into JWT claims
- Three Supabase client utilities with proper cookie-based auth
- Auth middleware with token refresh, login redirect, and admin route protection
- Seed data: 2 installers, 3 roof types, 2 green tech rules (2025)

## Task Commits

1. **Task 1: Scaffold Next.js 15 project** - `61dcf01` (feat)
2. **Task 2: Database schema, RLS, seed data** - `0b78448` (feat)
3. **Task 3: Supabase utilities, middleware, types** - `d512312` (feat)
4. **Task 4: Supabase connection verification** - human checkpoint (approved)

## Files Created/Modified
- `src/lib/supabase/server.ts` - Server-side Supabase client with cookie-based auth
- `src/lib/supabase/client.ts` - Browser-side Supabase client
- `src/lib/supabase/admin.ts` - Admin client with service_role key
- `src/lib/types/database.types.ts` - TypeScript types matching database schema
- `src/lib/types/roles.ts` - UserRole type, DTOs, getUserRole/isAdmin helpers
- `src/middleware.ts` - Auth token refresh, login redirect, admin route protection
- `supabase/migrations/00001_create_schema.sql` - Full 8-table schema
- `supabase/migrations/00002_create_rls.sql` - 35 RLS policies + custom access token hook
- `supabase/seed.sql` - Installers, roof types, green tech rules
- `src/app/layout.tsx` - Root layout with ThemeProvider
- `src/app/globals.css` - Solar energy color scheme (emerald green, light/dark)

## Decisions Made
- All prices in ore (integer math) to avoid floating-point
- Tailwind v4 @theme directive instead of tailwind.config.ts
- product_prices completely blocked from salespeople; customer_prices view as safe alternative
- handle_new_user trigger auto-creates profile from user_metadata

## Deviations from Plan
None - plan executed as specified.

## User Setup Required
- Supabase project created and connected via .env.local ✓
- Migrations applied via SQL Editor ✓
- Custom Access Token Hook must be enabled in Supabase Dashboard → Authentication → Hooks

## Next Phase Readiness
- All Supabase utilities ready for auth flow (Plan 01-02)
- Database schema complete for entire application
- Middleware ready to protect routes

---
*Phase: 01-foundation*
*Completed: 2026-02-27*
