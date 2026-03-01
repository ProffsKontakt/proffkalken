"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getAuth } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUserRole } from "@/lib/types/roles";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const priceSchema = z.object({
  product_id: z.string().uuid("Ogiltig produkt"),
  installer_id: z.string().uuid("Ogiltig installatör"),
  purchase_price: z.coerce.number().int().nonnegative("Inköpspris kan inte vara negativt"),
  installer_fee: z.coerce.number().int().nonnegative("Arvode kan inte vara negativt"),
  pk_margin: z.coerce.number().int().nonnegative("Marginal kan inte vara negativ"),
  customer_price: z.coerce.number().int().nonnegative("Kundpris kan inte vara negativt"),
});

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

interface PriceRow {
  id: string;
  purchase_price: number;
  installer_fee: number;
  pk_margin: number;
  customer_price: number;
  is_active: boolean;
  products: { name: string; type: string } | null;
  installers: { name: string } | null;
}

export async function getPrices(): Promise<PriceRow[]> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("product_prices")
    .select("*, products(name, type), installers(name)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getPrices error:", error.message);
    return [];
  }

  return (data ?? []) as PriceRow[];
}

export async function getProductsAndInstallers() {
  const { supabase } = await requireAdmin();

  const [productsRes, installersRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, type")
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("installers")
      .select("id, name")
      .eq("is_active", true)
      .order("name"),
  ]);

  return {
    products: productsRes.data ?? [],
    installers: installersRes.data ?? [],
  };
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

export async function createPrice(
  formData: FormData
): Promise<{ success?: boolean; error?: string }> {
  await requireAdmin();

  const raw = {
    product_id: formData.get("product_id") as string,
    installer_id: formData.get("installer_id") as string,
    purchase_price: Number(formData.get("purchase_price")),
    installer_fee: Number(formData.get("installer_fee")),
    pk_margin: Number(formData.get("pk_margin")),
    customer_price: Number(formData.get("customer_price")),
  };

  const validation = priceSchema.safeParse(raw);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("product_prices").insert(validation.data);

  if (error) {
    if (error.message.includes("duplicate key") || error.message.includes("unique")) {
      return { error: "Pris för denna produkt/installatör-kombination finns redan" };
    }
    return { error: error.message };
  }

  revalidatePath("/admin/pricing");
  return { success: true };
}

export async function togglePriceActive(
  id: string,
  isActive: boolean
): Promise<{ success?: boolean; error?: string }> {
  await requireAdmin();

  const admin = createAdminClient();
  const { error } = await admin
    .from("product_prices")
    .update({ is_active: !isActive })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/pricing");
  return { success: true };
}
