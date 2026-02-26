# Stack Research: Solcellskalkylator

## Recommended Stack

### Framework: Next.js 15 (App Router)
- **Why:** Server Components keep sensitive pricing data server-side by default. API routes handle role-based data filtering. Vercel deployment is zero-config.
- **Confidence:** High

### Database: PostgreSQL via Supabase
- **Why:** Row-level security (RLS) policies enforce role-based access at the database level — even if application code has a bug, salespeople can't query purchase prices. Supabase provides auth, database, and real-time subscriptions in one service.
- **Alternative:** Neon (serverless Postgres) if Supabase feels heavy.
- **Confidence:** High

### Auth: Supabase Auth (or NextAuth/Auth.js v5)
- **Why:** Built-in with Supabase. Supports email/password, role claims in JWT. Admin/salesperson roles stored as user metadata.
- **Confidence:** High

### Styling: Tailwind CSS + shadcn/ui
- **Why:** Rapid UI development, consistent design system. shadcn/ui gives production-ready form components (critical for a calculator app with many inputs).
- **Confidence:** High

### State Management: React Hook Form + Zod
- **Why:** Calculator requires complex form state with real-time validation and derived calculations. Zod schemas validate both client and server-side.
- **Confidence:** High

### CRM Integration: Pipedrive REST API
- **Why:** Pipedrive has a well-documented REST API. No official SDK needed — simple fetch calls to create/update deals with custom fields.
- **API docs:** https://developers.pipedrive.com/docs/api/v1
- **Confidence:** Medium (depends on Pipedrive plan/API access)

### Deployment: Vercel
- **Why:** Native Next.js support. Edge functions for API routes. Preview deployments for testing.
- **Confidence:** High

## What NOT to Use

| Technology | Why Not |
|-----------|---------|
| Firebase/Firestore | Client-side SDK exposes data structure; harder to enforce strict role-based filtering |
| SPA-only (Vite/React) | No server-side rendering means pricing logic must run client-side, risking data exposure |
| Google Sheets API | Scaling issues, no role-based access, fragile |
| Excel automation | What we're replacing — same limitations |
| MongoDB | Relational data (products → prices → margins → users) fits SQL better |
| Redux/Zustand | Overkill for form-based calculator — React Hook Form handles state |

## Key Architecture Decisions

1. **Server-side pricing calculations** — All margin/TB calculations happen server-side. API returns only role-appropriate data.
2. **Database-level security** — PostgreSQL RLS policies as second layer of defense beyond application code.
3. **Typed API** — Zod schemas shared between client and server ensure data integrity.

---
*Research completed: 2026-02-27*
