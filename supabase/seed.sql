-- =============================================================================
-- Seed data for Solcellskalkylator
-- =============================================================================
-- NOTE: Auth users (Julian, Viktor, test salesperson) must be created via
-- Supabase Auth admin API or dashboard, NOT via seed SQL.
-- The handle_new_user trigger will auto-create their profiles.
-- =============================================================================

-- Installers
insert into public.installers (name, contact_person) values
  ('Sun-Bro AB', 'Dainius'),
  ('Helios', 'Julian och Viktor');

-- Roof types (installation costs at 0 initially -- admin configures later)
insert into public.roof_types (name, installation_cost) values
  ('Tegeltak', 0),
  ('Plattak', 0),
  ('Papptak', 0);

-- Green tech deduction rules (2025)
-- Batteri: 48.5% deduction, max 50 000 kr (= 5 000 000 ore) per person
-- Solpanel: 14.55% deduction, max 50 000 kr (= 5 000 000 ore) per person
insert into public.green_tech_rules (category, deduction_percent, max_per_person, valid_from) values
  ('batteri', 48.5, 5000000, '2025-01-01'),
  ('solpanel', 14.55, 5000000, '2025-01-01');
