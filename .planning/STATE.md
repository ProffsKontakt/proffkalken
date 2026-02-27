# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-27)

**Core value:** Saljare ska snabbt kunna rakna ut korrekta kundpriser med automatiskt gront avdrag och se exakt hur deras provision paverkas -- utan att se marginaler.
**Current focus:** Phase 1 - Foundation

## Current Position

Phase: 1 of 6 (Foundation)
Plan: 3 of 4 in current phase
Status: Executing
Last activity: 2026-02-27 -- Completed 01-03 app shell and sidebar navigation

Progress: [██░░░░░░░░] 18%

## Performance Metrics

**Velocity:**
- Total plans completed: 3
- Average duration: ~9 min
- Total execution time: ~27 min

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Foundation | 3/4 | ~27 min | ~9 min |

**Recent Trend:**
- Last 5 plans: 01-01 (~8 min), 01-02 (~6 min), 01-03 (~13 min)
- Trend: Stable

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Stack: Next.js 15 (App Router) + Supabase (PostgreSQL + Auth + RLS) + Tailwind/shadcn/ui + Vercel
- Three-layer security: Application -> Database RLS -> Frontend isolation
- All calculations server-side only
- Separate response types per role (AdminDTO vs SalespersonDTO)
- Generic login error message -- never reveals which field is wrong (01-02)
- useActionState (React 19) for server action state management (01-02)
- Route groups: (auth) for login, (dashboard) for authenticated pages (01-02)
- Deactivated users signed out immediately after auth check (01-02)
- SidebarProvider wraps all dashboard content; SidebarInset contains header + main (01-03)
- Role detection uses Profile.role directly in client components (01-03)
- Navigation items defined as static arrays filtered by role (01-03)
- UserNav in SidebarFooter with dropdown for logout (01-03)

### Pending Todos

None yet.

### Blockers/Concerns

- Green tech calculation must match existing Excel exactly -- salespeople will compare
- Commission rounding: use integer math (ore), round only at display
- Pipedrive API credentials needed before Phase 6

## Session Continuity

Last session: 2026-02-27
Stopped at: Completed 01-03-PLAN.md (app shell and sidebar navigation)
Resume file: .planning/phases/01-foundation/01-03-SUMMARY.md

---
*Last updated: 2026-02-27 after 01-03 execution*
