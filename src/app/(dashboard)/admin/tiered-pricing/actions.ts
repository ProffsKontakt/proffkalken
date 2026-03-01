"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAuth } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUserRole } from "@/lib/types/roles";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function requireAdmin() {
  const { supabase, user } = await getAuth();
  if (!user) redirect("/login");
  if (getUserRole(user) !== "admin") redirect("/");
  return { supabase, user };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getInstallers() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("installers")
    .select("id, name")
    .eq("is_active", true)
    .order("name");
  return data ?? [];
}

export async function getTieredPricingData(installerId: string) {
  await requireAdmin();
  const admin = createAdminClient();

  const [tiersRes, addonsRes, batteryRes, modulesRes, fixedRes] = await Promise.all([
    admin
      .from("installer_panel_tiers")
      .select("*")
      .eq("installer_id", installerId)
      .order("min_panels"),
    admin
      .from("installer_panel_addons")
      .select("*")
      .eq("installer_id", installerId)
      .order("name"),
    admin
      .from("installer_battery_options")
      .select("*")
      .eq("installer_id", installerId)
      .order("name"),
    admin
      .from("installer_extra_battery_modules")
      .select("*")
      .eq("installer_id", installerId)
      .order("name"),
    admin
      .from("installer_fixed_costs")
      .select("*")
      .eq("installer_id", installerId)
      .order("name"),
  ]);

  return {
    tiers: tiersRes.data ?? [],
    addons: addonsRes.data ?? [],
    batteryOptions: batteryRes.data ?? [],
    extraModules: modulesRes.data ?? [],
    fixedCosts: fixedRes.data ?? [],
  };
}

// ---------------------------------------------------------------------------
// Mutations — generic CRUD for each table
// ---------------------------------------------------------------------------

type MutationResult = Promise<{ success?: boolean; error?: string }>;

export async function createPanelTier(data: {
  installer_id: string;
  label: string;
  min_panels: number;
  max_panels: number;
  base_price: number;
  extra_panel_price: number;
}): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_panel_tiers").insert(data);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function updatePanelTier(
  id: string,
  data: {
    label?: string;
    min_panels?: number;
    max_panels?: number;
    base_price?: number;
    extra_panel_price?: number;
    is_active?: boolean;
  }
): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_panel_tiers").update(data).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function createPanelAddon(data: {
  installer_id: string;
  name: string;
  price_per_panel: number;
  flat_price: number;
  is_per_panel: boolean;
}): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_panel_addons").insert(data);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function updatePanelAddon(
  id: string,
  data: {
    name?: string;
    price_per_panel?: number;
    flat_price?: number;
    is_per_panel?: boolean;
    is_active?: boolean;
  }
): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_panel_addons").update(data).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function createBatteryOption(data: {
  installer_id: string;
  name: string;
  description?: string;
  base_price: number;
}): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_battery_options").insert(data);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function updateBatteryOption(
  id: string,
  data: { name?: string; description?: string; base_price?: number; is_active?: boolean }
): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_battery_options").update(data).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function createExtraModule(data: {
  installer_id: string;
  name: string;
  price: number;
}): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_extra_battery_modules").insert(data);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function updateExtraModule(
  id: string,
  data: { name?: string; price?: number; is_active?: boolean }
): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_extra_battery_modules").update(data).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function createFixedCost(data: {
  installer_id: string;
  name: string;
  price: number;
  included_by_default: boolean;
}): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_fixed_costs").insert(data);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

export async function updateFixedCost(
  id: string,
  data: { name?: string; price?: number; included_by_default?: boolean; is_active?: boolean }
): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("installer_fixed_costs").update(data).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Sun-Bro pricing import — populates all tiers/addons/batteries from Excel data
// ---------------------------------------------------------------------------

export async function importSunBroPricing(installerId: string): MutationResult {
  await requireAdmin();
  const admin = createAdminClient();

  // Sun-Bro pricing data from the Excel sheet (all prices in ore)
  const tiers = [
    { label: "15–19 paneler", min_panels: 15, max_panels: 19, base_price: 8900000, extra_panel_price: 350000 },
    { label: "20–24 paneler", min_panels: 20, max_panels: 24, base_price: 10500000, extra_panel_price: 340000 },
    { label: "25–29 paneler", min_panels: 25, max_panels: 29, base_price: 12100000, extra_panel_price: 330000 },
    { label: "30–34 paneler", min_panels: 30, max_panels: 34, base_price: 13600000, extra_panel_price: 320000 },
    { label: "35–39 paneler", min_panels: 35, max_panels: 39, base_price: 15000000, extra_panel_price: 310000 },
    { label: "40–44 paneler", min_panels: 40, max_panels: 44, base_price: 16300000, extra_panel_price: 300000 },
  ];

  const addons = [
    { name: "Tilt 15°", price_per_panel: 50000, flat_price: 0, is_per_panel: true },
    { name: "Tilt 25°", price_per_panel: 60000, flat_price: 0, is_per_panel: true },
    { name: "Papptak (extra tätning)", price_per_panel: 30000, flat_price: 0, is_per_panel: true },
    { name: "Råspont (förstärkning)", price_per_panel: 25000, flat_price: 0, is_per_panel: true },
    { name: "Horisontell montering", price_per_panel: 15000, flat_price: 0, is_per_panel: true },
    { name: "Byggnadsställning", price_per_panel: 0, flat_price: 1500000, is_per_panel: false },
  ];

  const batteryOptions = [
    { name: "Growatt 5kWh + SPH 5000", description: "5 kWh batteri + hybrid-växelriktare", base_price: 4500000 },
    { name: "Growatt 10kWh + SPH 6000", description: "10 kWh batteri + hybrid-växelriktare", base_price: 6500000 },
    { name: "Growatt 15kWh + SPH 8000", description: "15 kWh batteri + hybrid-växelriktare", base_price: 8500000 },
    { name: "Dyness 5.12kWh + Deye 5kW", description: "5.12 kWh batteri + hybrid-växelriktare", base_price: 4800000 },
    { name: "Dyness 10.24kWh + Deye 8kW", description: "10.24 kWh batteri + hybrid-växelriktare", base_price: 7200000 },
  ];

  const extraModules = [
    { name: "Dyness 3.84 kWh tilläggsmodul", price: 1800000 },
    { name: "Growatt 5 kWh tilläggsmodul", price: 2000000 },
  ];

  const fixedCosts = [
    { name: "Besiktning", price: 500000, included_by_default: true },
    { name: "Serviceavtal (1 år)", price: 0, included_by_default: false },
  ];

  // Use upsert-like approach: delete existing then insert
  // This is safe for import since we're replacing all data for the installer
  await Promise.all([
    admin.from("installer_panel_tiers").delete().eq("installer_id", installerId),
    admin.from("installer_panel_addons").delete().eq("installer_id", installerId),
    admin.from("installer_battery_options").delete().eq("installer_id", installerId),
    admin.from("installer_extra_battery_modules").delete().eq("installer_id", installerId),
    admin.from("installer_fixed_costs").delete().eq("installer_id", installerId),
  ]);

  const results = await Promise.all([
    admin.from("installer_panel_tiers").insert(tiers.map((t) => ({ ...t, installer_id: installerId }))),
    admin.from("installer_panel_addons").insert(addons.map((a) => ({ ...a, installer_id: installerId }))),
    admin.from("installer_battery_options").insert(batteryOptions.map((b) => ({ ...b, installer_id: installerId }))),
    admin.from("installer_extra_battery_modules").insert(extraModules.map((m) => ({ ...m, installer_id: installerId }))),
    admin.from("installer_fixed_costs").insert(fixedCosts.map((f) => ({ ...f, installer_id: installerId }))),
  ]);

  for (const r of results) {
    if (r.error) return { error: r.error.message };
  }

  revalidatePath("/admin/tiered-pricing");
  return { success: true };
}
