-- =============================================================================
-- Migration: 00001_create_schema.sql
-- Description: Full database schema for Solcellskalkylator
-- All prices stored as integers in ore (1 kr = 100 ore) to avoid floating-point
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Profiles (linked to auth.users via trigger)
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 2. Auto-create profile on auth.users insert
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 3. Installers
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 4. Product type enum
-- ---------------------------------------------------------------------------
create type public.product_type as enum (
  'batteri',
  'solpanel',
  'vaxelriktare',
  'smartmatare',
  'kablage',
  'montagesystem',
  'extrakomponent'
);

-- ---------------------------------------------------------------------------
-- 5. Products
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type public.product_type not null,
  brand text,
  capacity_kwh decimal,
  watt_per_panel integer,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- ---------------------------------------------------------------------------
-- 6. Product prices (the pricing chain -- admin-only data)
-- ---------------------------------------------------------------------------
create table public.product_prices (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  installer_id uuid not null references public.installers on delete cascade,
  purchase_price integer not null default 0,
  installer_fee integer not null default 0,
  pk_margin integer not null default 0,
  customer_price integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(product_id, installer_id)
);

alter table public.product_prices enable row level security;

-- ---------------------------------------------------------------------------
-- 7. Roof types
-- ---------------------------------------------------------------------------
create table public.roof_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  installation_cost integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.roof_types enable row level security;

-- ---------------------------------------------------------------------------
-- 8. Green tech deduction rules (configurable, not hardcoded)
-- ---------------------------------------------------------------------------
create table public.green_tech_rules (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  deduction_percent decimal not null,
  max_per_person integer not null,
  valid_from date not null default current_date,
  valid_to date,
  created_at timestamptz not null default now()
);

alter table public.green_tech_rules enable row level security;

-- ---------------------------------------------------------------------------
-- 9. Quotes
-- ---------------------------------------------------------------------------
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
  total_customer_price integer not null default 0,
  total_green_deduction integer not null default 0,
  total_after_deduction integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected')),
  pipedrive_deal_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.quotes enable row level security;

-- ---------------------------------------------------------------------------
-- 10. Quote line items
-- ---------------------------------------------------------------------------
create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes on delete cascade,
  product_id uuid not null references public.products on delete restrict,
  product_price_id uuid not null references public.product_prices on delete restrict,
  quantity integer not null default 1,
  unit_customer_price integer not null default 0,
  total_customer_price integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.quote_items enable row level security;

-- ---------------------------------------------------------------------------
-- Auto-update updated_at trigger for tables with that column
-- ---------------------------------------------------------------------------
create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.installers
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.products
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.product_prices
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.quotes
  for each row execute function public.update_updated_at();
