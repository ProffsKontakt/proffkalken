"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/types/roles";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CalculatorProduct {
  product_id: string;
  product_name: string;
  product_type: string;
  brand: string | null;
  watt_per_panel: number | null;
  capacity_kwh: number | null;
  customer_price: number; // ore
  product_price_id: string;
}

export interface CalculatorInstaller {
  id: string;
  name: string;
}

export interface CalculatorRoofType {
  id: string;
  name: string;
  installation_cost: number; // ore
}

export interface GreenTechRule {
  id: string;
  category: string;
  deduction_percent: number;
  max_per_person: number; // ore
}

// ---------------------------------------------------------------------------
// Data loading
// ---------------------------------------------------------------------------

export async function getCalculatorData() {
  const supabase = await createClient();
  // Auth already verified by middleware — use fast getSession
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) redirect("/login");

  const user = session.user;
  const role = getUserRole(user);

  const [installersRes, roofTypesRes, greenRulesRes] = await Promise.all([
    supabase
      .from("installers")
      .select("id, name")
      .eq("is_active", true)
      .order("name"),
    supabase.from("roof_types").select("id, name, installation_cost").order("name"),
    supabase
      .from("green_tech_rules")
      .select("id, category, deduction_percent, max_per_person")
      .lte("valid_from", new Date().toISOString().slice(0, 10))
      .or("valid_to.is.null,valid_to.gte." + new Date().toISOString().slice(0, 10)),
  ]);

  return {
    userId: user.id,
    role,
    installers: (installersRes.data ?? []) as CalculatorInstaller[],
    roofTypes: (roofTypesRes.data ?? []) as CalculatorRoofType[],
    greenTechRules: (greenRulesRes.data ?? []) as GreenTechRule[],
  };
}

export async function getProductsForInstaller(
  installerId: string
): Promise<CalculatorProduct[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const role = getUserRole(user);

  if (role === "admin") {
    // Admin: read from product_prices with full join
    const { data, error } = await supabase
      .from("product_prices")
      .select("id, customer_price, product_id, products(id, name, type, brand, watt_per_panel, capacity_kwh)")
      .eq("installer_id", installerId)
      .eq("is_active", true);

    if (error || !data) return [];

    return data.map((row) => ({
      product_id: row.product_id,
      product_name: (row.products as any)?.name ?? "",
      product_type: (row.products as any)?.type ?? "",
      brand: (row.products as any)?.brand ?? null,
      watt_per_panel: (row.products as any)?.watt_per_panel ?? null,
      capacity_kwh: (row.products as any)?.capacity_kwh ?? null,
      customer_price: row.customer_price,
      product_price_id: row.id,
    }));
  } else {
    // Saljare: use the customer_prices view + join products
    const { data: priceData, error: priceError } = await supabase
      .from("customer_prices")
      .select("product_id, customer_price")
      .eq("installer_id", installerId);

    if (priceError || !priceData || priceData.length === 0) return [];

    const productIds = priceData.map((p) => p.product_id);
    const { data: productData } = await supabase
      .from("products")
      .select("id, name, type, brand, watt_per_panel, capacity_kwh")
      .in("id", productIds)
      .eq("is_active", true);

    if (!productData) return [];

    const priceMap = new Map(priceData.map((p) => [p.product_id, p.customer_price]));

    return productData.map((prod) => ({
      product_id: prod.id,
      product_name: prod.name,
      product_type: prod.type,
      brand: prod.brand,
      watt_per_panel: prod.watt_per_panel,
      capacity_kwh: prod.capacity_kwh,
      customer_price: priceMap.get(prod.id) ?? 0,
      // Saljare doesn't have product_price_id access, we'll resolve it on save
      product_price_id: "",
    }));
  }
}

// ---------------------------------------------------------------------------
// Save quote
// ---------------------------------------------------------------------------

const quoteItemSchema = z.object({
  product_id: z.string().uuid(),
  product_price_id: z.string(),
  quantity: z.number().int().positive(),
  unit_customer_price: z.number().int().nonnegative(),
  total_customer_price: z.number().int().nonnegative(),
});

const saveQuoteSchema = z.object({
  installer_id: z.string().uuid("Välj en installatör"),
  customer_type: z.enum(["privatperson", "foretag"]),
  roof_type_id: z.string().uuid().nullable(),
  num_owners: z.number().int().min(1).max(2),
  num_panels: z.number().int().nonnegative().nullable(),
  watt_per_panel: z.number().int().nonnegative().nullable(),
  system_size_kwp: z.number().nonnegative().nullable(),
  items: z.array(quoteItemSchema).min(1, "Lägg till minst en produkt"),
  total_customer_price: z.number().int().nonnegative(),
  total_green_deduction: z.number().int().nonnegative(),
  total_after_deduction: z.number().int(),
});

export type SaveQuoteInput = z.infer<typeof saveQuoteSchema>;

export async function saveQuote(
  input: SaveQuoteInput
): Promise<{ success?: boolean; quoteId?: string; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const validation = saveQuoteSchema.safeParse(input);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  const d = validation.data;
  const role = getUserRole(user);

  // For saljare, resolve product_price_ids from the admin client
  let items = d.items;
  if (role !== "admin") {
    // Look up product_price_ids for this installer
    const { data: priceRows } = await supabase
      .from("customer_prices")
      .select("product_id, customer_price")
      .eq("installer_id", d.installer_id);

    // We need the actual product_price_id — query via admin or a helper
    // Since saljare can't read product_prices, we use a server-side lookup
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const adminClient = createAdminClient();
    const { data: fullPrices } = await adminClient
      .from("product_prices")
      .select("id, product_id")
      .eq("installer_id", d.installer_id)
      .eq("is_active", true);

    if (fullPrices) {
      const idMap = new Map(fullPrices.map((p) => [p.product_id, p.id]));
      items = items.map((item) => ({
        ...item,
        product_price_id: idMap.get(item.product_id) ?? item.product_price_id,
      }));
    }
  }

  // Insert the quote
  const { data: quote, error: quoteError } = await supabase
    .from("quotes")
    .insert({
      user_id: user.id,
      installer_id: d.installer_id,
      customer_type: d.customer_type,
      roof_type_id: d.roof_type_id,
      num_owners: d.num_owners,
      num_panels: d.num_panels,
      watt_per_panel: d.watt_per_panel,
      system_size_kwp: d.system_size_kwp,
      total_customer_price: d.total_customer_price,
      total_green_deduction: d.total_green_deduction,
      total_after_deduction: d.total_after_deduction,
      status: "draft",
    })
    .select("id")
    .single();

  if (quoteError || !quote) {
    return { error: quoteError?.message ?? "Kunde inte skapa offert" };
  }

  // Insert line items
  const lineItems = items.map((item) => ({
    quote_id: quote.id,
    product_id: item.product_id,
    product_price_id: item.product_price_id,
    quantity: item.quantity,
    unit_customer_price: item.unit_customer_price,
    total_customer_price: item.total_customer_price,
  }));

  const { error: itemsError } = await supabase
    .from("quote_items")
    .insert(lineItems);

  if (itemsError) {
    // Clean up the quote if items fail
    await supabase.from("quotes").delete().eq("id", quote.id);
    return { error: itemsError.message };
  }

  revalidatePath("/calculator");
  revalidatePath("/quotes");
  return { success: true, quoteId: quote.id };
}
