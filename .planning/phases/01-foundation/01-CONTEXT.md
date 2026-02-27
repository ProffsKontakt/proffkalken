# Phase 1: Foundation - Context

**Gathered:** 2026-02-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Auth, roles, database schema, and project scaffolding with server-side role enforcement. Users can securely log in with role-based access where admins see full pricing data and salespeople never see margins — enforced at every layer. This phase also sets up the full database schema and app shell that later phases build on.

</domain>

<decisions>
## Implementation Decisions

### Login & session flow
- Minimal login page with ProffsKontakt logo centered, email + password fields
- No password reset in v1 — admin manually resets passwords for the small team
- Login page is the only unauthenticated route

### Role-based views
- Two roles only: Admin and Säljare (no flexible role system needed)
- Full Swedish UI throughout — all labels, buttons, error messages, navigation in Swedish

### Database & schema
- Full schema defined upfront in Phase 1 (users, products, installers, quotes, etc.) — later phases add API routes and UI
- Seed data: Julian + Viktor as admins, a test salesperson, sample products, and an installer for development/testing
- Admin can create new users via simple form after initial seed

### User management
- User fields: namn, email, roll (Admin/Säljare), provisionsmodell (100% or 50%)
- Soft delete (deactivation) — user can't log in but data/quotes remain, can be reactivated
- Admin can reset any user's password from the admin panel

### Visual design direction
- Light and dark mode with toggle
- Color scheme at Claude's discretion — professional palette fitting a solar energy company
- Design feel: mix of modern SaaS (Linear/Notion shell) and spreadsheet tool (data-dense content areas)

### Security & access
- Email + password auth is sufficient — no rate limiting or extra barriers needed
- Basic login audit log: track who logged in and when, visible to admin

### Mobile responsiveness
- Must work equally well on desktop and mobile — salespeople use it in the field
- Admin panel also needs mobile responsiveness
- Full responsive web app across all views

### Hosting & deployment
- Deploy on Vercel

### Claude's Discretion
- Session duration and "remember me" behavior
- Login error messages (generic vs specific)
- App layout: same app with filtered content vs separate admin/salesperson layouts
- Post-login landing page / app shell structure
- Frontend framework choice
- Database choice
- UI component library and styling approach
- Color scheme and visual density
- Public URL with login vs Vercel deployment protection
- New user password setup flow (admin sets vs auto-generated)
- PWA vs responsive web only

</decisions>

<specifics>
## Specific Ideas

- "Mix between modern SaaS and spreadsheet tool" — clean, polished shell (like Linear/Notion) but data-dense content areas where numbers and pricing are the focus
- 2-5 total users expected — Julian + Viktor as admins, 1-3 salespeople
- Commission model field on user profile ties into Phase 5 but should be settable from day one

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-02-27*
