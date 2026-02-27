# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-27)

**Core value:** Saljare ska snabbt kunna rakna ut korrekta kundpriser med automatiskt gront avdrag och se exakt hur deras provision paverkas -- utan att se marginaler.
**Current focus:** Phase 1 - Foundation

## Current Position

Phase: 1 of 6 (Foundation)
Plan: 0 of ? in current phase
Status: Ready to plan
Last activity: 2026-02-27 -- Roadmap created with 6 phases covering 38 requirements

Progress: [░░░░░░░░░░] 0%

## Performance Metrics

**Velocity:**
- Total plans completed: 0
- Average duration: -
- Total execution time: 0 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| - | - | - | - |

**Recent Trend:**
- Last 5 plans: -
- Trend: -

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Stack: Next.js 15 (App Router) + Supabase (PostgreSQL + Auth + RLS) + Tailwind/shadcn/ui + Vercel
- Three-layer security: Application -> Database RLS -> Frontend isolation
- All calculations server-side only
- Separate response types per role (AdminDTO vs SalespersonDTO)

### Pending Todos

None yet.

### Blockers/Concerns

- Green tech calculation must match existing Excel exactly -- salespeople will compare
- Commission rounding: use integer math (ore), round only at display
- Pipedrive API credentials needed before Phase 6

## Session Continuity

Last session: 2026-02-27
Stopped at: Roadmap created, ready for Phase 1 planning
Resume file: None

---
*Last updated: 2026-02-27 after roadmap creation*
