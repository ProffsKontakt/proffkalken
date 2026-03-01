"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import type { TieredQuoteInput, TieredQuoteResult, InstallerPricingData } from "./types";

// Fetch all pricing data for an installer (for the configurator UI)
export async function getInstallerPricingData(installerId: string): Promise<InstallerPricingData> {
  const admin = createAdminClient();

  const [tiersRes, addonsRes, batteryRes, modulesRes, fixedRes] = await Promise.all([
    admin
      .from("installer_panel_tiers")
      .select("*")
      .eq("installer_id", installerId)
      .eq("is_active", true)
      .order("min_panels"),
    admin
      .from("installer_panel_addons")
      .select("*")
      .eq("installer_id", installerId)
      .eq("is_active", true)
      .order("name"),
    admin
      .from("installer_battery_options")
      .select("*")
      .eq("installer_id", installerId)
      .eq("is_active", true)
      .order("name"),
    admin
      .from("installer_extra_battery_modules")
      .select("*")
      .eq("installer_id", installerId)
      .eq("is_active", true)
      .order("name"),
    admin
      .from("installer_fixed_costs")
      .select("*")
      .eq("installer_id", installerId)
      .eq("is_active", true)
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

// Call the Postgres function for server-side price calculation
export async function calculateTieredPrice(input: TieredQuoteInput): Promise<TieredQuoteResult> {
  const admin = createAdminClient();

  const { data, error } = await admin.rpc("calculate_tiered_quote_price", {
    p_installer_id: input.installer_id,
    p_num_panels: input.num_panels,
    p_addon_ids: input.addon_ids,
    p_battery_option_id: input.battery_option_id,
    p_extra_module_ids: input.extra_module_ids,
    p_customer_type: input.customer_type,
    p_num_owners: input.num_owners,
  });

  if (error) {
    return { error: error.message } as TieredQuoteResult;
  }

  return data as TieredQuoteResult;
}
