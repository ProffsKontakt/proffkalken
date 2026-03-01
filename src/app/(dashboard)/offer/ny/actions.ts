"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getAuth } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUserRole } from "@/lib/types/roles";
import type { TieredQuoteResult } from "@/lib/pricing/types";

// ---------------------------------------------------------------------------
// Data loading
// ---------------------------------------------------------------------------

export async function getOfferData() {
  const { supabase, user } = await getAuth();
  if (!user) redirect("/login");

  const role = getUserRole(user);

  const [installersRes, greenRulesRes] = await Promise.all([
    supabase
      .from("installers")
      .select("id, name")
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("green_tech_rules")
      .select("id, category, deduction_percent, max_per_person")
      .lte("valid_from", new Date().toISOString().slice(0, 10))
      .or("valid_to.is.null,valid_to.gte." + new Date().toISOString().slice(0, 10)),
  ]);

  return {
    userId: user.id,
    role,
    installers: installersRes.data ?? [],
    greenTechRules: greenRulesRes.data ?? [],
  };
}

export async function getInstallerPricingForOffer(installerId: string) {
  const { user } = await getAuth();
  if (!user) redirect("/login");

  // Use admin client to fetch pricing data (salespeople can read tiers via RLS,
  // but we need all tables consistently)
  const admin = createAdminClient();

  const [tiersRes, addonsRes, batteryRes, modulesRes, fixedRes] = await Promise.all([
    admin
      .from("installer_panel_tiers")
      .select("id, label, min_panels, max_panels, base_price, extra_panel_price")
      .eq("installer_id", installerId)
      .eq("is_active", true)
      .order("min_panels"),
    admin
      .from("installer_panel_addons")
      .select("id, name, price_per_panel, flat_price, is_per_panel")
      .eq("installer_id", installerId)
      .eq("is_active", true)
      .order("name"),
    admin
      .from("installer_battery_options")
      .select("id, name, description, base_price")
      .eq("installer_id", installerId)
      .eq("is_active", true)
      .order("name"),
    admin
      .from("installer_extra_battery_modules")
      .select("id, name, price")
      .eq("installer_id", installerId)
      .eq("is_active", true)
      .order("name"),
    admin
      .from("installer_fixed_costs")
      .select("id, name, price, included_by_default")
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

// ---------------------------------------------------------------------------
// Server-side price calculation
// ---------------------------------------------------------------------------

export async function calculatePrice(input: {
  installer_id: string;
  num_panels: number;
  addon_ids: string[];
  battery_option_id: string | null;
  extra_module_ids: string[];
  customer_type: "privatperson" | "foretag";
  num_owners: number;
}): Promise<TieredQuoteResult> {
  const { user } = await getAuth();
  if (!user) redirect("/login");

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

  const role = getUserRole(user);
  const result = data as TieredQuoteResult;

  // Strip cost data from response for salespeople
  if (role !== "admin") {
    return {
      ...result,
      cost_price: 0,
    };
  }

  return result;
}

// ---------------------------------------------------------------------------
// Save tiered offer
// ---------------------------------------------------------------------------

const saveTieredOfferSchema = z.object({
  installer_id: z.string().uuid(),
  num_panels: z.number().int().min(1),
  customer_type: z.enum(["privatperson", "foretag"]),
  num_owners: z.number().int().min(1).max(2),
  addon_ids: z.array(z.string().uuid()),
  battery_option_id: z.string().uuid().nullable(),
  extra_module_ids: z.array(z.string().uuid()),
  tilt_degrees: z.number().int().min(0).max(90).default(0),
  has_papptak: z.boolean().default(false),
  has_raspont: z.boolean().default(false),
  has_horizontal: z.boolean().default(false),
  has_scaffolding: z.boolean().default(false),
});

export type SaveTieredOfferInput = z.infer<typeof saveTieredOfferSchema>;

export async function saveTieredOffer(
  input: SaveTieredOfferInput
): Promise<{ success?: boolean; quoteId?: string; error?: string }> {
  const { supabase, user } = await getAuth();
  if (!user) redirect("/login");

  const validation = saveTieredOfferSchema.safeParse(input);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  const d = validation.data;

  // Server-side re-compute price (never trust client values)
  const admin = createAdminClient();
  const { data: priceData, error: priceError } = await admin.rpc("calculate_tiered_quote_price", {
    p_installer_id: d.installer_id,
    p_num_panels: d.num_panels,
    p_addon_ids: d.addon_ids,
    p_battery_option_id: d.battery_option_id,
    p_extra_module_ids: d.extra_module_ids,
    p_customer_type: d.customer_type,
    p_num_owners: d.num_owners,
  });

  if (priceError || !priceData) {
    return { error: priceError?.message ?? "Kunde inte beräkna pris" };
  }

  const price = priceData as TieredQuoteResult;
  if (price.error) {
    return { error: price.error };
  }

  // Insert the quote
  const { data: quote, error: quoteError } = await supabase
    .from("quotes")
    .insert({
      user_id: user.id,
      installer_id: d.installer_id,
      customer_type: d.customer_type,
      num_owners: d.num_owners,
      num_panels: d.num_panels,
      panel_tier_id: price.tier_id,
      battery_option_id: d.battery_option_id,
      tilt_degrees: d.tilt_degrees,
      has_papptak: d.has_papptak,
      has_raspont: d.has_raspont,
      has_horizontal: d.has_horizontal,
      has_scaffolding: d.has_scaffolding,
      cost_price: price.cost_price,
      pk_markup: 0,
      total_customer_price: price.cost_price,
      total_green_deduction: price.total_green_deduction,
      total_after_deduction: price.price_after_deduction,
      offer_mode: "tiered",
      status: "draft",
    })
    .select("id")
    .single();

  if (quoteError || !quote) {
    return { error: quoteError?.message ?? "Kunde inte skapa offert" };
  }

  // Insert selected addons
  if (d.addon_ids.length > 0) {
    await supabase.from("quote_addons").insert(
      d.addon_ids.map((addonId) => ({ quote_id: quote.id, addon_id: addonId }))
    );
  }

  // Insert selected extra modules
  if (d.extra_module_ids.length > 0) {
    // Look up prices for modules
    const { data: modules } = await admin
      .from("installer_extra_battery_modules")
      .select("id, price")
      .in("id", d.extra_module_ids);

    if (modules) {
      await supabase.from("quote_extra_modules").insert(
        modules.map((m) => ({
          quote_id: quote.id,
          module_id: m.id,
          quantity: 1,
          unit_price: m.price,
        }))
      );
    }
  }

  revalidatePath("/offer/ny");
  revalidatePath("/quotes");
  return { success: true, quoteId: quote.id };
}
