"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/types/roles";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const productSchema = z.object({
  name: z.string().min(1, "Namn krävs"),
  type: z.enum(
    [
      "batteri",
      "solpanel",
      "vaxelriktare",
      "smartmatare",
      "kablage",
      "montagesystem",
      "extrakomponent",
    ],
    { message: "Ogiltig produkttyp" }
  ),
  brand: z.string().optional(),
  capacity_kwh: z.coerce.number().nonnegative().optional(),
  watt_per_panel: z.coerce.number().int().nonnegative().optional(),
  description: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  if (getUserRole(user) !== "admin") redirect("/");

  return { supabase, user };
}

/** Fast variant for read-only queries during page render (middleware already verified auth). */
async function requireAdminFast() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) redirect("/login");
  if (getUserRole(session.user) !== "admin") redirect("/");

  return { supabase, user: session.user };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getProducts() {
  const { supabase } = await requireAdminFast();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getProducts error:", error.message);
    return [];
  }

  return data ?? [];
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

export async function createProduct(
  formData: FormData
): Promise<{ success?: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  const raw = {
    name: formData.get("name") as string,
    type: formData.get("type") as string,
    brand: (formData.get("brand") as string) || undefined,
    capacity_kwh: formData.get("capacity_kwh")
      ? Number(formData.get("capacity_kwh"))
      : undefined,
    watt_per_panel: formData.get("watt_per_panel")
      ? Number(formData.get("watt_per_panel"))
      : undefined,
    description: (formData.get("description") as string) || undefined,
  };

  const validation = productSchema.safeParse(raw);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  const { error } = await supabase.from("products").insert(validation.data);

  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  return { success: true };
}

export async function toggleProductActive(
  id: string,
  isActive: boolean
): Promise<{ success?: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  const { error } = await supabase
    .from("products")
    .update({ is_active: !isActive })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  return { success: true };
}
