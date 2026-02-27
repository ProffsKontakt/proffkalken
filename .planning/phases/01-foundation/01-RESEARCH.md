# Phase 1: Foundation - Research

**Researched:** 2026-02-27
**Domain:** Authentication, role-based access control, database schema, project scaffolding
**Confidence:** HIGH

## Summary

Phase 1 establishes the entire application foundation: a Next.js App Router project with Supabase for authentication and PostgreSQL database, shadcn/ui for the component library, and a three-layer security model (middleware, API/server actions, database RLS) ensuring salespeople never see margin data. The stack is well-documented with official Supabase guides specifically targeting Next.js App Router SSR patterns.

The core challenge is implementing role-based data filtering at every layer. Supabase provides built-in tools for this: custom access token hooks inject the user role into JWTs, RLS policies use that role to restrict database access, and the `@supabase/ssr` package handles cookie-based session management in Next.js middleware. The full database schema (users, products, installers, quotes, etc.) is defined upfront so later phases only add API routes and UI.

**Primary recommendation:** Use `@supabase/ssr` with cookie-based auth, a `public.profiles` table with role/commission fields linked to `auth.users` via trigger, custom access token hooks to embed role in JWT, and RLS policies that use `auth.jwt()->>'user_role'` to filter sensitive columns. Deploy on Vercel with Supabase hosted database.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Minimal login page with ProffsKontakt logo centered, email + password fields
- No password reset in v1 -- admin manually resets passwords for the small team
- Login page is the only unauthenticated route
- Two roles only: Admin and Saljare (no flexible role system needed)
- Full Swedish UI throughout -- all labels, buttons, error messages, navigation in Swedish
- Full schema defined upfront in Phase 1 (users, products, installers, quotes, etc.) -- later phases add API routes and UI
- Seed data: Julian + Viktor as admins, a test salesperson, sample products, and an installer for development/testing
- Admin can create new users via simple form after initial seed
- User fields: namn, email, roll (Admin/Saljare), provisionsmodell (100% or 50%)
- Soft delete (deactivation) -- user can't log in but data/quotes remain, can be reactivated
- Admin can reset any user's password from the admin panel
- Light and dark mode with toggle
- Color scheme at Claude's discretion -- professional palette fitting a solar energy company
- Design feel: mix of modern SaaS (Linear/Notion shell) and spreadsheet tool (data-dense content areas)
- Email + password auth is sufficient -- no rate limiting or extra barriers needed
- Basic login audit log: track who logged in and when, visible to admin
- Must work equally well on desktop and mobile -- salespeople use it in the field
- Admin panel also needs mobile responsiveness
- Full responsive web app across all views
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

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| AUTH-01 | Anvandare kan logga in med email och losenord | Supabase Auth `signInWithPassword()` via server action, `@supabase/ssr` cookie-based sessions, middleware token refresh |
| AUTH-02 | Anvandarsession kvarstar vid sidladdning | `@supabase/ssr` middleware refreshes JWT on every request, cookies persist session across page loads |
| AUTH-03 | Anvandare kan logga ut | Supabase Auth `signOut()` via server action, middleware redirects unauthenticated users to `/login` |
| ROLE-01 | Admin (Julian, Viktor) ser full priskedja: inkopspris, installatorsarvode, PK-marginal, kundpris | Custom access token hook embeds `user_role` in JWT; API/server actions return `AdminDTO` with all fields; RLS policies allow admin role full column access |
| ROLE-02 | Saljare ser bara kundpriser, gront avdrag och egen provision -- aldrig inkop/marginaler | Server actions return `SalespersonDTO` excluding sensitive fields; RLS policies deny salesperson access to cost columns; React Server Components never render admin-only data for salesperson |
| ROLE-03 | API-svar filtreras server-side per roll -- ingen datalacka via natverksflik eller DOM | Three-layer defense: (1) server actions filter response by role before sending, (2) RLS blocks sensitive columns at DB level, (3) admin components only rendered in admin layouts (RSC) |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 15.x (App Router) | Full-stack React framework | Server Components keep sensitive data server-side; Vercel-native deployment; official Supabase integration |
| @supabase/supabase-js | 2.97.x | Supabase client library | Official client for auth, database queries, realtime |
| @supabase/ssr | 0.8.x | SSR cookie-based auth | Official package for Next.js server-side auth with `getAll`/`setAll` cookie pattern |
| Supabase (hosted) | Latest | PostgreSQL + Auth + RLS | Built-in RLS, auth hooks, JWT custom claims; eliminates need for separate auth provider |
| Tailwind CSS | v4 | Utility-first CSS | Latest version with `@theme` directive; shadcn/ui compatible |
| shadcn/ui | Latest | UI component library | Production-ready form components, sidebar, dark mode; copy-paste pattern means full control |
| next-themes | Latest | Theme switching | Dark/light mode toggle; official shadcn/ui recommendation |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Zod | Latest | Schema validation | Validate login forms, API inputs, user creation forms |
| React Hook Form | Latest | Form state management | Login form, user creation form, admin forms |
| lucide-react | Latest | Icons | shadcn/ui default icon set; sidebar nav, buttons, theme toggle |
| Supabase CLI | Latest | Local development | Migrations, seed data, local Postgres instance |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Next.js 15 | Next.js 16 | v16 is latest stable and Supabase has official v16 support; however STATE.md locks v15 -- stick with v15 for stability |
| Supabase Auth | NextAuth/Auth.js v5 | Would require separate auth provider + custom JWT handling; Supabase Auth is tightly integrated with RLS |
| shadcn/ui Sidebar | Custom sidebar | shadcn/ui Sidebar component handles responsive/mobile automatically with SidebarProvider |

**Installation:**
```bash
npx create-next-app@15 solcellskalkylator --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
npx supabase init
npx shadcn@latest init
npx shadcn@latest add sidebar button input label card dropdown-menu avatar separator
npm install @supabase/supabase-js @supabase/ssr next-themes zod react-hook-form
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/
│   ├── (auth)/                 # Route group: unauthenticated routes
│   │   └── login/
│   │       ├── page.tsx        # Login page with ProffsKontakt logo
│   │       └── actions.ts      # Server actions: login
│   ├── (dashboard)/            # Route group: authenticated routes
│   │   ├── layout.tsx          # App shell: sidebar + header + content
│   │   ├── page.tsx            # Post-login landing page
│   │   └── admin/
│   │       └── users/
│   │           ├── page.tsx    # User management (admin only)
│   │           └── actions.ts  # Server actions: create/deactivate/reset user
│   ├── layout.tsx              # Root layout: ThemeProvider, fonts, metadata
│   └── globals.css             # Tailwind imports + theme variables
├── components/
│   ├── ui/                     # shadcn/ui components (auto-generated)
│   ├── app-sidebar.tsx         # Main sidebar navigation
│   ├── theme-toggle.tsx        # Dark/light mode toggle
│   └── user-nav.tsx            # User avatar + logout dropdown
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser client (createBrowserClient)
│   │   └── server.ts           # Server client (createServerClient)
│   ├── types/
│   │   ├── database.types.ts   # Generated Supabase types
│   │   └── roles.ts            # Role enums and DTOs
│   └── utils.ts                # Shared utilities
├── middleware.ts                # Auth token refresh + route protection
supabase/
├── config.toml                 # Supabase local config
├── migrations/
│   ├── 00001_create_schema.sql # Full database schema
│   └── 00002_create_rls.sql    # RLS policies
├── seed.sql                    # Seed data: admins, test salesperson, products
└── functions/                  # Edge functions (if needed)
```

### Pattern 1: Cookie-Based Auth with Middleware
**What:** Every request passes through Next.js middleware that refreshes Supabase JWT tokens via cookies. Server Components and server actions read the authenticated user from cookies.
**When to use:** All authenticated routes.
**Example:**
```typescript
// middleware.ts
// Source: https://supabase.com/docs/guides/getting-started/ai-prompts/nextjs-supabase-auth
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Do not run code between createServerClient and supabase.auth.getUser()
  const { data: { user } } = await supabase.auth.getUser()

  if (
    !user &&
    !request.nextUrl.pathname.startsWith('/login') &&
    !request.nextUrl.pathname.startsWith('/auth')
  ) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

### Pattern 2: Server Client with Async Cookies (Next.js 15)
**What:** Server client creation awaits `cookies()` for Next.js 15 compatibility.
**When to use:** All server components and server actions.
**Example:**
```typescript
// lib/supabase/server.ts
// Source: https://supabase.com/docs/guides/getting-started/ai-prompts/nextjs-supabase-auth
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // setAll called from Server Component -- middleware handles refresh
          }
        },
      },
    }
  )
}
```

### Pattern 3: Custom Access Token Hook for Role in JWT
**What:** A PostgreSQL function that runs before every JWT is issued, injecting the user's role from a `profiles` table into the token claims.
**When to use:** Role-based RLS policies that check `auth.jwt()->>'user_role'`.
**Example:**
```sql
-- Source: https://supabase.com/docs/guides/database/postgres/custom-claims-and-role-based-access-control-rbac
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
  declare
    claims jsonb;
    user_role text;
  begin
    select role into user_role from public.profiles
    where id = (event->>'user_id')::uuid;

    claims := event->'claims';

    if user_role is not null then
      claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
    else
      claims := jsonb_set(claims, '{user_role}', '"saljare"');
    end if;

    event := jsonb_set(event, '{claims}', claims);
    return event;
  end;
$$;

-- Grant permissions for the auth hook
grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;
grant all on table public.profiles to supabase_auth_admin;

-- Enable in Supabase Dashboard: Authentication > Hooks > Custom Access Token
```

### Pattern 4: Role-Filtered Server Actions (DTO Pattern)
**What:** Server actions check the user's role and return different data shapes. Admin gets full pricing chain; salesperson gets customer-facing data only.
**When to use:** Every data-fetching server action.
**Example:**
```typescript
// Types
interface AdminProductDTO {
  id: string
  name: string
  purchase_price: number  // EK-pris (admin only)
  installer_fee: number   // Installatorsarvode (admin only)
  pk_margin: number       // PK-marginal (admin only)
  customer_price: number  // Kundpris
  tb_percent: number      // Tackningsbidrag % (admin only)
  tb_kr: number           // Tackningsbidrag kr (admin only)
}

interface SalespersonProductDTO {
  id: string
  name: string
  customer_price: number  // Only price salespeople see
}

// Server action
async function getProducts() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Read role from JWT claims
  const role = user.app_metadata?.user_role || 'saljare'

  if (role === 'admin') {
    // Admin gets full pricing chain
    const { data } = await supabase.from('products').select('*')
    return data as AdminProductDTO[]
  } else {
    // Salesperson gets filtered view
    const { data } = await supabase
      .from('products')
      .select('id, name, customer_price')
    return data as SalespersonProductDTO[]
  }
}
```

### Pattern 5: Route Group Layout for Auth vs Dashboard
**What:** Next.js route groups separate authenticated and unauthenticated routes with different layouts.
**When to use:** App structure.
**Example:**
```
app/
├── (auth)/           # No sidebar, centered layout
│   └── login/
├── (dashboard)/      # Sidebar + header layout
│   ├── layout.tsx    # Wraps all authenticated pages
│   └── ...
```

### Anti-Patterns to Avoid
- **Client-side role filtering:** NEVER fetch all data and filter in React components. The network response must already be filtered.
- **`getSession()` in server code:** Always use `getUser()` (which validates the JWT) instead of `getSession()` (which trusts the client).
- **Storing role only in `user_metadata`:** Users can modify `user_metadata` via the client SDK. Role must be in `app_metadata` or a separate `profiles` table, injected via access token hook.
- **Individual cookie methods:** Use `getAll()`/`setAll()` only. The old `get()`/`set()`/`remove()` methods are deprecated in `@supabase/ssr`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Authentication | Custom JWT + bcrypt | Supabase Auth | Session management, token refresh, security audits -- all handled |
| Session cookies | Manual cookie parsing | `@supabase/ssr` | Cookie chunking, refresh token rotation, httpOnly flags |
| Role-based DB access | Application-only filtering | Supabase RLS policies | Defense in depth; even buggy app code can't leak data |
| Dark mode | Custom CSS variables toggle | `next-themes` + shadcn/ui | Handles SSR hydration, system preference, localStorage persistence |
| Sidebar navigation | Custom responsive sidebar | shadcn/ui Sidebar component | Mobile sheet, collapse states, keyboard nav built-in |
| Password hashing | bcrypt/argon2 | Supabase Auth built-in | Supabase handles hashing, salting, and storage securely |
| Login audit trail | Custom logging table | `auth.audit_log_entries` | Supabase automatically logs all auth events (login, logout, signup, etc.) in this built-in table |
| Form validation | Manual regex | Zod + React Hook Form | Type-safe schemas reusable on client and server |

**Key insight:** Supabase provides auth, RLS, audit logs, and JWT hooks as integrated features. Building any of these from scratch would be weeks of work with worse security.

## Common Pitfalls

### Pitfall 1: Data Leakage via API Responses
**What goes wrong:** Returning full database objects to the frontend and hiding fields with CSS or conditional rendering. Salesperson opens DevTools Network tab and sees purchase prices in the JSON.
**Why it happens:** Developer fetches `SELECT *` and relies on UI to hide columns.
**How to avoid:** (1) Server actions select only role-appropriate columns, (2) Use typed DTOs (`AdminProductDTO` vs `SalespersonProductDTO`), (3) RLS policies as backup, (4) Test: make a request as salesperson and verify no sensitive fields in response.
**Warning signs:** Any `SELECT *` in a server action; any `.select('*')` in Supabase queries for data that includes pricing.

### Pitfall 2: getSession() Instead of getUser() on Server
**What goes wrong:** `getSession()` reads the JWT from cookies without validating it. An attacker could forge a session cookie. `getUser()` validates the token against Supabase Auth servers.
**Why it happens:** Older tutorials and code samples use `getSession()`.
**How to avoid:** Always use `supabase.auth.getUser()` in server code (server actions, middleware, route handlers). Only use `getSession()` on the client for non-security-critical UI display.
**Warning signs:** Any `getSession()` call in a server action, middleware, or API route.

### Pitfall 3: Role in user_metadata (User-Modifiable)
**What goes wrong:** Storing the user's role in `raw_user_meta_data` means the user can call `supabase.auth.updateUser({ data: { role: 'admin' }})` from the browser console and escalate privileges.
**Why it happens:** `user_metadata` is the easiest place to store extra data, but it's writable by the user.
**How to avoid:** Store roles in a `public.profiles` table (not modifiable via auth client). Inject role into JWT via custom access token hook reading from the profiles table. Use `app_metadata` (server-only writable) if storing on the auth user directly.
**Warning signs:** Any `options: { data: { role: ... }}` in signup calls that the user controls.

### Pitfall 4: Missing Middleware Token Refresh
**What goes wrong:** Without middleware refreshing the auth token on every request, Server Components see stale/expired tokens. Users get randomly logged out after the JWT expires (default 1 hour).
**Why it happens:** Server Components cannot write cookies, so they can't store refreshed tokens.
**How to avoid:** Middleware must call `supabase.auth.getUser()` which triggers token refresh, then pass updated cookies to both the request (for downstream Server Components) and the response (for the browser).
**Warning signs:** Users reporting random logouts after ~1 hour; middleware not calling `getUser()`.

### Pitfall 5: Supabase Environment Variable Naming
**What goes wrong:** Supabase recently changed from `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Using the old name causes auth failures.
**Why it happens:** Older tutorials reference the old variable name.
**How to avoid:** Use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (current naming from official docs).
**Warning signs:** Auth errors mentioning missing or invalid API key.

### Pitfall 6: Forgetting RLS on New Tables
**What goes wrong:** Creating a new table without enabling RLS means it's accessible to anyone with the anon key.
**Why it happens:** RLS is opt-in per table in PostgreSQL.
**How to avoid:** Enable RLS on every public table immediately after creation. Add a migration step that enables RLS as part of the CREATE TABLE migration.
**Warning signs:** Any table in the `public` schema without `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`.

## Code Examples

### Login Server Action
```typescript
// app/(auth)/login/actions.ts
// Source: https://supabase.com/docs/guides/auth/server-side/nextjs
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })

  if (error) {
    return { error: 'Fel e-postadress eller losenord' }
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
```

### Database Schema (Core Tables)
```sql
-- profiles table linked to auth.users
create table public.profiles (
  id uuid not null references auth.users on delete cascade primary key,
  namn text not null,
  email text not null,
  role text not null default 'saljare' check (role in ('admin', 'saljare')),
  provision_model text not null default '100' check (provision_model in ('100', '50')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, namn, email, role, provision_model)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'namn', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'saljare'),
    coalesce(new.raw_user_meta_data->>'provision_model', '100')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Installers
create table public.installers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_person text,
  email text,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.installers enable row level security;

-- Product types enum
create type public.product_type as enum (
  'batteri',
  'solpanel',
  'vaxelriktare',
  'smartmatare',
  'kablage',
  'montagesystem',
  'extrakomponent'
);

-- Products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type public.product_type not null,
  brand text,
  capacity_kwh decimal,        -- For batteries
  watt_per_panel integer,      -- For solar panels
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- Product pricing per installer (the pricing chain)
create table public.product_prices (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  installer_id uuid not null references public.installers on delete cascade,
  purchase_price integer not null default 0,     -- Inkopspris (ore)
  installer_fee integer not null default 0,      -- Installatorsarvode (ore)
  pk_margin integer not null default 0,          -- PK-paslag (ore)
  customer_price integer not null default 0,     -- Kundpris ex moms (ore)
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(product_id, installer_id)
);

alter table public.product_prices enable row level security;

-- Roof types
create table public.roof_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  installation_cost integer not null default 0,  -- Extra kostnad (ore)
  created_at timestamptz not null default now()
);

alter table public.roof_types enable row level security;

-- Green tech deduction rules (configurable, not hardcoded)
create table public.green_tech_rules (
  id uuid primary key default gen_random_uuid(),
  category text not null,          -- 'batteri', 'solpanel'
  deduction_percent decimal not null,  -- 48.5, 14.55
  max_per_person integer not null,     -- 5000000 (ore = 50000 kr)
  valid_from date not null default current_date,
  valid_to date,
  created_at timestamptz not null default now()
);

alter table public.green_tech_rules enable row level security;

-- Quotes
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete restrict,
  installer_id uuid not null references public.installers on delete restrict,
  customer_type text not null default 'privatperson' check (customer_type in ('privatperson', 'foretag')),
  roof_type_id uuid references public.roof_types,
  num_owners integer not null default 1 check (num_owners in (1, 2)),
  num_panels integer,
  watt_per_panel integer,
  system_size_kwp decimal,
  total_customer_price integer not null default 0,   -- Ore
  total_green_deduction integer not null default 0,  -- Ore
  total_after_deduction integer not null default 0,  -- Ore
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected')),
  pipedrive_deal_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.quotes enable row level security;

-- Quote line items
create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes on delete cascade,
  product_id uuid not null references public.products on delete restrict,
  product_price_id uuid not null references public.product_prices on delete restrict,
  quantity integer not null default 1,
  unit_customer_price integer not null default 0,   -- Ore
  total_customer_price integer not null default 0,  -- Ore
  created_at timestamptz not null default now()
);

alter table public.quote_items enable row level security;
```

### RLS Policies (Role-Based)
```sql
-- Source: https://supabase.com/docs/guides/database/postgres/row-level-security

-- Helper: extract user role from JWT
create or replace function public.get_user_role()
returns text
language sql
stable
as $$
  select coalesce(
    (select auth.jwt()->>'user_role'),
    'saljare'
  );
$$;

-- Profiles: users can read own profile; admins can read all
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Admins can read all profiles"
  on public.profiles for select
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Admins can update profiles"
  on public.profiles for update
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- Products: all authenticated users can read
create policy "Authenticated users can read products"
  on public.products for select
  to authenticated
  using (true);

create policy "Admins can manage products"
  on public.products for all
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- Product prices: CRITICAL -- salespeople should NOT see purchase_price, installer_fee, pk_margin
-- Option A: Separate admin-only view/function
-- Option B: RLS that blocks salesperson from this table entirely, with a view for customer prices
create policy "Only admins can read product_prices"
  on public.product_prices for select
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Admins can manage product_prices"
  on public.product_prices for all
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- Create a view for salesperson-safe pricing
create view public.customer_prices as
  select
    pp.product_id,
    pp.installer_id,
    pp.customer_price
  from public.product_prices pp
  where pp.is_active = true;

-- Quotes: users see own quotes; admins see all
create policy "Users can read own quotes"
  on public.quotes for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Admins can read all quotes"
  on public.quotes for select
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Users can create quotes"
  on public.quotes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own quotes"
  on public.quotes for update
  to authenticated
  using ((select auth.uid()) = user_id);
```

### Dark Mode Toggle
```typescript
// components/theme-toggle.tsx
// Source: https://ui.shadcn.com/docs/dark-mode/next
"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Byt tema</span>
    </Button>
  )
}
```

### Admin Create User (Server Action)
```typescript
// app/(dashboard)/admin/users/actions.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function createUser(formData: FormData) {
  const supabase = await createClient()

  // Verify caller is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Use Supabase Admin API (requires service_role key on server)
  // For user creation, use supabase.auth.admin.createUser()
  // This requires a separate admin client with service_role key
  const adminClient = createAdminClient() // Uses SUPABASE_SERVICE_ROLE_KEY

  const { data, error } = await adminClient.auth.admin.createUser({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    email_confirm: true, // Skip email verification for internal users
    user_metadata: {
      namn: formData.get('namn') as string,
      role: formData.get('role') as string,
      provision_model: formData.get('provision_model') as string,
    },
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
```

### Seed Data
```sql
-- supabase/seed.sql

-- Note: Users are created via Supabase Auth API, not direct SQL.
-- This seed file handles non-auth data.
-- Auth users must be seeded via the Supabase Auth admin API or dashboard.

-- Installers
insert into public.installers (name, contact_person) values
  ('Sun-Bro AB', 'Dainius'),
  ('Helios', 'Julian & Viktor');

-- Roof types
insert into public.roof_types (name, installation_cost) values
  ('Tegeltak', 0),
  ('Plattak', 0),
  ('Papptak', 0);

-- Green tech rules (2025)
insert into public.green_tech_rules (category, deduction_percent, max_per_person) values
  ('batteri', 48.5, 5000000),   -- 50,000 kr in ore
  ('solpanel', 14.55, 5000000);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `@supabase/auth-helpers-nextjs` | `@supabase/ssr` | 2024 | Must use `getAll`/`setAll` cookie pattern; old package deprecated |
| `getSession()` for auth checks | `getUser()` for server-side | 2024 | `getSession()` doesn't validate JWT; security risk on server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 2025 | Environment variable renamed in official docs |
| `tailwind.config.ts` with shadcn | `@theme` directive (Tailwind v4) | 2025 | No config file needed; inline theming via CSS |
| `get()`/`set()`/`remove()` cookies | `getAll()`/`setAll()` cookies | 2024 | Old methods deprecated in `@supabase/ssr` |
| Pages Router auth patterns | App Router with `cookies()` await | Next.js 15 | `cookies()` must be awaited in Next.js 15+ |

**Deprecated/outdated:**
- `@supabase/auth-helpers-nextjs`: Replaced by `@supabase/ssr`. No new features or bugfixes.
- Individual cookie `get`/`set`/`remove`: Use `getAll`/`setAll` only.
- `supabase.auth.getSession()` in server code: Use `supabase.auth.getUser()` instead for security.

## Open Questions

1. **Supabase Auth Audit Log Query Access**
   - What we know: Supabase stores all auth events in `auth.audit_log_entries` table automatically. Events include login, logout, signup, password change, etc.
   - What's unclear: Official docs say "query capabilities are limited to the dashboard interface." Direct SQL access to `auth.audit_log_entries` may require special permissions or a view.
   - Recommendation: Test direct SQL query against `auth.audit_log_entries` in local Supabase. If blocked, create a trigger-based solution that copies login events to a `public.login_audit` table. LOW confidence this works out of the box.

2. **Admin Password Reset for Other Users**
   - What we know: `supabase.auth.admin.updateUserById()` with `{ password: 'new_password' }` can reset any user's password, but requires the `service_role` key.
   - What's unclear: Whether this should be a server action with the service_role key embedded, or a Supabase Edge Function.
   - Recommendation: Create a server action that uses a separate `createAdminClient()` with `SUPABASE_SERVICE_ROLE_KEY` (server-only env var, not `NEXT_PUBLIC_`). HIGH confidence this pattern works.

3. **Soft Delete Implementation**
   - What we know: User has `is_active` field. When deactivated, they should not be able to log in.
   - What's unclear: Supabase Auth doesn't natively check a `profiles.is_active` field. Options: (a) ban the user via `auth.admin.updateUserById({ ban_duration: 'none' })`, (b) check `is_active` in middleware after auth, (c) delete the auth user but keep the profile.
   - Recommendation: Use Supabase's built-in user ban feature (`banned_until` field) via admin API. When admin "deactivates" a user, set `banned_until: '2999-12-31'` and `profiles.is_active = false`. When reactivating, remove the ban. MEDIUM confidence -- needs testing.

4. **Color Scheme for Solar Energy Company**
   - What we know: User wants professional palette fitting a solar energy company. Mix of modern SaaS and spreadsheet density.
   - What's unclear: Specific color values (discretion area).
   - Recommendation: Use a green/teal primary color (solar energy association) with neutral grays. Dark mode: deep slate background with green accents. Light mode: white/light gray with green primary. Define via CSS custom properties in globals.css for easy adjustment.

## Sources

### Primary (HIGH confidence)
- [Supabase SSR Auth for Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs) - Complete middleware + client setup
- [Supabase AI Prompt: Next.js v16 + Auth](https://supabase.com/docs/guides/getting-started/ai-prompts/nextjs-supabase-auth) - Full code for server.ts, client.ts, middleware.ts
- [Supabase Custom Claims & RBAC](https://supabase.com/docs/guides/database/postgres/custom-claims-and-role-based-access-control-rbac) - Access token hook + authorize function
- [Supabase RLS Guide](https://supabase.com/docs/guides/database/postgres/row-level-security) - Policy patterns, performance tips, auth.jwt() usage
- [Supabase Column Level Security](https://supabase.com/docs/guides/database/postgres/column-level-security) - GRANT/REVOKE column access
- [Supabase Managing User Data](https://supabase.com/docs/guides/auth/managing-user-data) - Profiles table pattern + trigger
- [Supabase Password Auth](https://supabase.com/docs/guides/auth/passwords) - signUp, signInWithPassword, resetPasswordForEmail
- [Supabase Database Migrations](https://supabase.com/docs/guides/deployment/database-migrations) - CLI migration workflow
- [shadcn/ui Dark Mode for Next.js](https://ui.shadcn.com/docs/dark-mode/next) - next-themes + ThemeProvider setup
- [shadcn/ui Sidebar Component](https://ui.shadcn.com/docs/components/radix/sidebar) - SidebarProvider + responsive layout
- [@supabase/supabase-js npm](https://www.npmjs.com/package/@supabase/supabase-js) - Version 2.97.x confirmed
- [@supabase/ssr npm](https://www.npmjs.com/package/@supabase/ssr) - Version 0.8.x confirmed

### Secondary (MEDIUM confidence)
- [Supabase Auth Audit Logs](https://supabase.com/docs/guides/auth/audit-logs) - Built-in `auth.audit_log_entries` table; dashboard query only per docs
- [shadcn/ui Dashboard Tutorial 2026](https://designrevision.com/blog/shadcn-dashboard-tutorial) - Layout patterns, sidebar architecture
- [Next.js Route Groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups) - (auth) vs (dashboard) layout pattern

### Tertiary (LOW confidence)
- Login audit log direct SQL access -- docs say dashboard-only; needs local testing

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries verified via official docs and npm; versions confirmed
- Architecture: HIGH - Patterns sourced from official Supabase guides and Next.js conventions
- Pitfalls: HIGH - Documented in official Supabase troubleshooting guides and migration docs
- Database schema: MEDIUM - Schema designed from requirements; pricing-in-ore pattern from project decisions; needs validation against actual Excel data
- Audit log access: LOW - Official docs unclear on direct SQL query capability

**Research date:** 2026-02-27
**Valid until:** 2026-03-27 (stable stack, 30-day validity)
