-- =============================================================================
-- Migration: 00002_create_rls.sql
-- Description: RLS policies, custom access token hook, and helper functions
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Helper: extract user role from JWT
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 2. Custom access token hook -- injects role into JWT claims
-- ---------------------------------------------------------------------------
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
volatile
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

-- ---------------------------------------------------------------------------
-- 3. RLS policies: profiles
-- ---------------------------------------------------------------------------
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

create policy "Admins can insert profiles"
  on public.profiles for insert
  to authenticated
  with check ((select public.get_user_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- 4. RLS policies: products
-- ---------------------------------------------------------------------------
create policy "Authenticated users can read products"
  on public.products for select
  to authenticated
  using (true);

create policy "Admins can insert products"
  on public.products for insert
  to authenticated
  with check ((select public.get_user_role()) = 'admin');

create policy "Admins can update products"
  on public.products for update
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Admins can delete products"
  on public.products for delete
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- 5. RLS policies: product_prices (CRITICAL: salespeople blocked entirely)
-- ---------------------------------------------------------------------------
create policy "Only admins can read product_prices"
  on public.product_prices for select
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Admins can insert product_prices"
  on public.product_prices for insert
  to authenticated
  with check ((select public.get_user_role()) = 'admin');

create policy "Admins can update product_prices"
  on public.product_prices for update
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Admins can delete product_prices"
  on public.product_prices for delete
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- 6. Salesperson-safe view of product prices (customer_price only)
-- ---------------------------------------------------------------------------
create view public.customer_prices as
  select
    pp.product_id,
    pp.installer_id,
    pp.customer_price
  from public.product_prices pp
  where pp.is_active = true;

-- ---------------------------------------------------------------------------
-- 7. RLS policies: installers
-- ---------------------------------------------------------------------------
create policy "Authenticated users can read installers"
  on public.installers for select
  to authenticated
  using (true);

create policy "Admins can insert installers"
  on public.installers for insert
  to authenticated
  with check ((select public.get_user_role()) = 'admin');

create policy "Admins can update installers"
  on public.installers for update
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Admins can delete installers"
  on public.installers for delete
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- 8. RLS policies: roof_types
-- ---------------------------------------------------------------------------
create policy "Authenticated users can read roof_types"
  on public.roof_types for select
  to authenticated
  using (true);

create policy "Admins can insert roof_types"
  on public.roof_types for insert
  to authenticated
  with check ((select public.get_user_role()) = 'admin');

create policy "Admins can update roof_types"
  on public.roof_types for update
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Admins can delete roof_types"
  on public.roof_types for delete
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- 9. RLS policies: green_tech_rules
-- ---------------------------------------------------------------------------
create policy "Authenticated users can read green_tech_rules"
  on public.green_tech_rules for select
  to authenticated
  using (true);

create policy "Admins can insert green_tech_rules"
  on public.green_tech_rules for insert
  to authenticated
  with check ((select public.get_user_role()) = 'admin');

create policy "Admins can update green_tech_rules"
  on public.green_tech_rules for update
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Admins can delete green_tech_rules"
  on public.green_tech_rules for delete
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- 10. RLS policies: quotes
-- ---------------------------------------------------------------------------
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

create policy "Admins can update all quotes"
  on public.quotes for update
  to authenticated
  using ((select public.get_user_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- 11. RLS policies: quote_items
-- ---------------------------------------------------------------------------
create policy "Users can read own quote items"
  on public.quote_items for select
  to authenticated
  using (
    exists (
      select 1 from public.quotes q
      where q.id = quote_id
      and q.user_id = (select auth.uid())
    )
  );

create policy "Admins can read all quote items"
  on public.quote_items for select
  to authenticated
  using ((select public.get_user_role()) = 'admin');

create policy "Users can insert own quote items"
  on public.quote_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.quotes q
      where q.id = quote_id
      and q.user_id = (select auth.uid())
    )
  );

create policy "Users can update own quote items"
  on public.quote_items for update
  to authenticated
  using (
    exists (
      select 1 from public.quotes q
      where q.id = quote_id
      and q.user_id = (select auth.uid())
    )
  );

create policy "Users can delete own quote items"
  on public.quote_items for delete
  to authenticated
  using (
    exists (
      select 1 from public.quotes q
      where q.id = quote_id
      and q.user_id = (select auth.uid())
    )
  );

create policy "Admins can manage all quote items"
  on public.quote_items for all
  to authenticated
  using ((select public.get_user_role()) = 'admin');
