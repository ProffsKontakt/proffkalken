-- =============================================================================
-- Migration: 00003_tiered_pricing.sql
-- Description: Tiered pricing engine for installer bundle pricing
-- All prices stored as integers in ore (1 kr = 100 ore)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Panel tiers — base price by panel range (e.g. 15-19, 20-24, etc.)
-- ---------------------------------------------------------------------------
create table public.installer_panel_tiers (
  id uuid primary key default gen_random_uuid(),
  installer_id uuid not null references public.installers on delete cascade,
  label text not null,             -- e.g. "15-19 paneler"
  min_panels integer not null,
  max_panels integer not null,
  base_price integer not null default 0,         -- total base cost (ore)
  extra_panel_price integer not null default 0,  -- cost per extra panel above min (ore)
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (min_panels > 0),
  check (max_panels >= min_panels),
  unique(installer_id, min_panels)
);

alter table public.installer_panel_tiers enable row level security;

-- ---------------------------------------------------------------------------
-- 2. Panel add-ons — per-panel or flat add-ons (tilt, papptak, etc.)
-- ---------------------------------------------------------------------------
create table public.installer_panel_addons (
  id uuid primary key default gen_random_uuid(),
  installer_id uuid not null references public.installers on delete cascade,
  name text not null,              -- e.g. "Tilt 15°", "Papptak", "Byggnadsställning"
  price_per_panel integer not null default 0,   -- ore, 0 if flat_price used
  flat_price integer not null default 0,         -- ore, 0 if per-panel
  is_per_panel boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(installer_id, name)
);

alter table public.installer_panel_addons enable row level security;

-- ---------------------------------------------------------------------------
-- 3. Battery options — battery + inverter packages
-- ---------------------------------------------------------------------------
create table public.installer_battery_options (
  id uuid primary key default gen_random_uuid(),
  installer_id uuid not null references public.installers on delete cascade,
  name text not null,              -- e.g. "Growatt 5kWh + SPH 5000"
  description text,
  base_price integer not null default 0,  -- ore
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(installer_id, name)
);

alter table public.installer_battery_options enable row level security;

-- ---------------------------------------------------------------------------
-- 4. Extra battery modules — add-on battery modules
-- ---------------------------------------------------------------------------
create table public.installer_extra_battery_modules (
  id uuid primary key default gen_random_uuid(),
  installer_id uuid not null references public.installers on delete cascade,
  name text not null,              -- e.g. "Dyness 3.84 kWh"
  price integer not null default 0,  -- ore
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(installer_id, name)
);

alter table public.installer_extra_battery_modules enable row level security;

-- ---------------------------------------------------------------------------
-- 5. Fixed costs — besiktning, service fees, etc.
-- ---------------------------------------------------------------------------
create table public.installer_fixed_costs (
  id uuid primary key default gen_random_uuid(),
  installer_id uuid not null references public.installers on delete cascade,
  name text not null,              -- e.g. "Besiktning", "Serviceavtal"
  price integer not null default 0,  -- ore
  included_by_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(installer_id, name)
);

alter table public.installer_fixed_costs enable row level security;

-- ---------------------------------------------------------------------------
-- 6. Commission rules (stubbed for phase 2)
-- ---------------------------------------------------------------------------
create table public.commission_rules (
  id uuid primary key default gen_random_uuid(),
  installer_id uuid not null references public.installers on delete cascade,
  provision_percent decimal not null default 0,
  min_quote_value integer not null default 0,  -- ore
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.commission_rules enable row level security;

-- ---------------------------------------------------------------------------
-- 7. ALTER quotes table — add tiered pricing columns
-- ---------------------------------------------------------------------------
alter table public.quotes
  add column panel_tier_id uuid references public.installer_panel_tiers,
  add column battery_option_id uuid references public.installer_battery_options,
  add column tilt_degrees integer default 0,
  add column has_papptak boolean default false,
  add column has_raspont boolean default false,
  add column has_horizontal boolean default false,
  add column has_scaffolding boolean default false,
  add column cost_price integer default 0,          -- ore, admin-only
  add column pk_markup integer default 0,           -- ore
  add column commission_amount integer default 0,   -- ore
  add column offer_mode text default 'legacy' check (offer_mode in ('legacy', 'tiered'));

-- ---------------------------------------------------------------------------
-- 8. Junction table for extra battery modules on a quote
-- ---------------------------------------------------------------------------
create table public.quote_extra_modules (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes on delete cascade,
  module_id uuid not null references public.installer_extra_battery_modules on delete restrict,
  quantity integer not null default 1,
  unit_price integer not null default 0,  -- ore
  created_at timestamptz not null default now(),
  unique(quote_id, module_id)
);

alter table public.quote_extra_modules enable row level security;

-- ---------------------------------------------------------------------------
-- 9. Junction table for selected addons on a quote
-- ---------------------------------------------------------------------------
create table public.quote_addons (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes on delete cascade,
  addon_id uuid not null references public.installer_panel_addons on delete restrict,
  created_at timestamptz not null default now(),
  unique(quote_id, addon_id)
);

alter table public.quote_addons enable row level security;

-- ---------------------------------------------------------------------------
-- 10. Updated_at triggers for new tables
-- ---------------------------------------------------------------------------
create trigger set_updated_at
  before update on public.installer_panel_tiers
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.installer_panel_addons
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.installer_battery_options
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.installer_extra_battery_modules
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.installer_fixed_costs
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.commission_rules
  for each row execute function public.update_updated_at();

-- ---------------------------------------------------------------------------
-- 11. RLS policies for new tables
-- ---------------------------------------------------------------------------

-- Panel tiers: all authenticated can read, only admin can write
create policy "Authenticated users can read panel tiers"
  on public.installer_panel_tiers for select
  to authenticated using (true);
create policy "Admins can insert panel tiers"
  on public.installer_panel_tiers for insert
  to authenticated with check ((select public.get_user_role()) = 'admin');
create policy "Admins can update panel tiers"
  on public.installer_panel_tiers for update
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Admins can delete panel tiers"
  on public.installer_panel_tiers for delete
  to authenticated using ((select public.get_user_role()) = 'admin');

-- Panel addons: all authenticated can read, only admin can write
create policy "Authenticated users can read panel addons"
  on public.installer_panel_addons for select
  to authenticated using (true);
create policy "Admins can insert panel addons"
  on public.installer_panel_addons for insert
  to authenticated with check ((select public.get_user_role()) = 'admin');
create policy "Admins can update panel addons"
  on public.installer_panel_addons for update
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Admins can delete panel addons"
  on public.installer_panel_addons for delete
  to authenticated using ((select public.get_user_role()) = 'admin');

-- Battery options: all authenticated can read, only admin can write
create policy "Authenticated users can read battery options"
  on public.installer_battery_options for select
  to authenticated using (true);
create policy "Admins can insert battery options"
  on public.installer_battery_options for insert
  to authenticated with check ((select public.get_user_role()) = 'admin');
create policy "Admins can update battery options"
  on public.installer_battery_options for update
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Admins can delete battery options"
  on public.installer_battery_options for delete
  to authenticated using ((select public.get_user_role()) = 'admin');

-- Extra battery modules: all authenticated can read, only admin can write
create policy "Authenticated users can read extra battery modules"
  on public.installer_extra_battery_modules for select
  to authenticated using (true);
create policy "Admins can insert extra battery modules"
  on public.installer_extra_battery_modules for insert
  to authenticated with check ((select public.get_user_role()) = 'admin');
create policy "Admins can update extra battery modules"
  on public.installer_extra_battery_modules for update
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Admins can delete extra battery modules"
  on public.installer_extra_battery_modules for delete
  to authenticated using ((select public.get_user_role()) = 'admin');

-- Fixed costs: all authenticated can read, only admin can write
create policy "Authenticated users can read fixed costs"
  on public.installer_fixed_costs for select
  to authenticated using (true);
create policy "Admins can insert fixed costs"
  on public.installer_fixed_costs for insert
  to authenticated with check ((select public.get_user_role()) = 'admin');
create policy "Admins can update fixed costs"
  on public.installer_fixed_costs for update
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Admins can delete fixed costs"
  on public.installer_fixed_costs for delete
  to authenticated using ((select public.get_user_role()) = 'admin');

-- Commission rules: only admin
create policy "Admins can read commission rules"
  on public.commission_rules for select
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Admins can insert commission rules"
  on public.commission_rules for insert
  to authenticated with check ((select public.get_user_role()) = 'admin');
create policy "Admins can update commission rules"
  on public.commission_rules for update
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Admins can delete commission rules"
  on public.commission_rules for delete
  to authenticated using ((select public.get_user_role()) = 'admin');

-- Quote extra modules: follow quote ownership
create policy "Users can read own quote extra modules"
  on public.quote_extra_modules for select
  to authenticated using (
    exists (select 1 from public.quotes q where q.id = quote_id and q.user_id = (select auth.uid()))
  );
create policy "Admins can read all quote extra modules"
  on public.quote_extra_modules for select
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Users can insert own quote extra modules"
  on public.quote_extra_modules for insert
  to authenticated with check (
    exists (select 1 from public.quotes q where q.id = quote_id and q.user_id = (select auth.uid()))
  );
create policy "Users can delete own quote extra modules"
  on public.quote_extra_modules for delete
  to authenticated using (
    exists (select 1 from public.quotes q where q.id = quote_id and q.user_id = (select auth.uid()))
  );
create policy "Admins can manage all quote extra modules"
  on public.quote_extra_modules for all
  to authenticated using ((select public.get_user_role()) = 'admin');

-- Quote addons: follow quote ownership
create policy "Users can read own quote addons"
  on public.quote_addons for select
  to authenticated using (
    exists (select 1 from public.quotes q where q.id = quote_id and q.user_id = (select auth.uid()))
  );
create policy "Admins can read all quote addons"
  on public.quote_addons for select
  to authenticated using ((select public.get_user_role()) = 'admin');
create policy "Users can insert own quote addons"
  on public.quote_addons for insert
  to authenticated with check (
    exists (select 1 from public.quotes q where q.id = quote_id and q.user_id = (select auth.uid()))
  );
create policy "Users can delete own quote addons"
  on public.quote_addons for delete
  to authenticated using (
    exists (select 1 from public.quotes q where q.id = quote_id and q.user_id = (select auth.uid()))
  );
create policy "Admins can manage all quote addons"
  on public.quote_addons for all
  to authenticated using ((select public.get_user_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- 12. Postgres function: calculate_tiered_quote_price()
-- Security definer — runs as owner, prevents client price tampering
-- ---------------------------------------------------------------------------
create or replace function public.calculate_tiered_quote_price(
  p_installer_id uuid,
  p_num_panels integer,
  p_addon_ids uuid[] default '{}',
  p_battery_option_id uuid default null,
  p_extra_module_ids uuid[] default '{}',
  p_customer_type text default 'privatperson',
  p_num_owners integer default 1
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tier record;
  v_base_price integer := 0;
  v_extra_panels integer := 0;
  v_extra_panels_cost integer := 0;
  v_addons_cost integer := 0;
  v_battery_cost integer := 0;
  v_modules_cost integer := 0;
  v_fixed_costs integer := 0;
  v_cost_price integer := 0;
  v_addon record;
  v_module record;
  v_fixed record;
  v_solar_deduction integer := 0;
  v_battery_deduction integer := 0;
  v_green_rule record;
begin
  -- Find the matching panel tier
  select * into v_tier
  from public.installer_panel_tiers
  where installer_id = p_installer_id
    and is_active = true
    and p_num_panels between min_panels and max_panels
  limit 1;

  if v_tier is null then
    return jsonb_build_object('error', 'Inget prisintervall matchar ' || p_num_panels || ' paneler');
  end if;

  v_base_price := v_tier.base_price;
  v_extra_panels := p_num_panels - v_tier.min_panels;
  v_extra_panels_cost := v_extra_panels * v_tier.extra_panel_price;

  -- Calculate add-ons
  for v_addon in
    select * from public.installer_panel_addons
    where id = any(p_addon_ids)
      and installer_id = p_installer_id
      and is_active = true
  loop
    if v_addon.is_per_panel then
      v_addons_cost := v_addons_cost + (v_addon.price_per_panel * p_num_panels);
    else
      v_addons_cost := v_addons_cost + v_addon.flat_price;
    end if;
  end loop;

  -- Battery option
  if p_battery_option_id is not null then
    select base_price into v_battery_cost
    from public.installer_battery_options
    where id = p_battery_option_id
      and installer_id = p_installer_id
      and is_active = true;
    v_battery_cost := coalesce(v_battery_cost, 0);
  end if;

  -- Extra battery modules
  for v_module in
    select * from public.installer_extra_battery_modules
    where id = any(p_extra_module_ids)
      and installer_id = p_installer_id
      and is_active = true
  loop
    v_modules_cost := v_modules_cost + v_module.price;
  end loop;

  -- Fixed costs (included by default)
  for v_fixed in
    select * from public.installer_fixed_costs
    where installer_id = p_installer_id
      and is_active = true
      and included_by_default = true
  loop
    v_fixed_costs := v_fixed_costs + v_fixed.price;
  end loop;

  v_cost_price := v_base_price + v_extra_panels_cost + v_addons_cost
                 + v_battery_cost + v_modules_cost + v_fixed_costs;

  -- Green tech deduction (only for privatperson)
  if p_customer_type = 'privatperson' then
    -- Solar deduction on (base + extra panels + addons)
    for v_green_rule in
      select * from public.green_tech_rules
      where category = 'solpanel'
        and valid_from <= current_date
        and (valid_to is null or valid_to >= current_date)
    loop
      v_solar_deduction := least(
        ((v_base_price + v_extra_panels_cost + v_addons_cost) * v_green_rule.deduction_percent / 100)::integer,
        v_green_rule.max_per_person * p_num_owners
      );
    end loop;

    -- Battery deduction on (battery + modules)
    if v_battery_cost + v_modules_cost > 0 then
      for v_green_rule in
        select * from public.green_tech_rules
        where category = 'batteri'
          and valid_from <= current_date
          and (valid_to is null or valid_to >= current_date)
      loop
        v_battery_deduction := least(
          ((v_battery_cost + v_modules_cost) * v_green_rule.deduction_percent / 100)::integer,
          v_green_rule.max_per_person * p_num_owners
        );
      end loop;
    end if;
  end if;

  return jsonb_build_object(
    'tier_id', v_tier.id,
    'tier_label', v_tier.label,
    'base_price', v_base_price,
    'extra_panels', v_extra_panels,
    'extra_panels_cost', v_extra_panels_cost,
    'addons_cost', v_addons_cost,
    'battery_cost', v_battery_cost,
    'modules_cost', v_modules_cost,
    'fixed_costs', v_fixed_costs,
    'cost_price', v_cost_price,
    'solar_deduction', v_solar_deduction,
    'battery_deduction', v_battery_deduction,
    'total_green_deduction', v_solar_deduction + v_battery_deduction,
    'price_after_deduction', v_cost_price - (v_solar_deduction + v_battery_deduction)
  );
end;
$$;
