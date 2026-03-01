"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/types/roles";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const installerSchema = z.object({
  name: z.string().min(1, "Namn krävs"),
  contact_person: z.string().optional(),
  email: z.union([z.string().email("Ogiltig e-postadress"), z.literal("")]).optional(),
  phone: z.string().optional(),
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

export async function getInstallers() {
  const { supabase } = await requireAdminFast();

  const { data, error } = await supabase
    .from("installers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getInstallers error:", error.message);
    return [];
  }

  return data ?? [];
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

export async function createInstaller(
  formData: FormData
): Promise<{ success?: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  const raw = {
    name: formData.get("name") as string,
    contact_person: (formData.get("contact_person") as string) || undefined,
    email: (formData.get("email") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
  };

  const validation = installerSchema.safeParse(raw);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  const { error } = await supabase.from("installers").insert(validation.data);

  if (error) return { error: error.message };

  revalidatePath("/admin/installers");
  return { success: true };
}

export async function toggleInstallerActive(
  id: string,
  isActive: boolean
): Promise<{ success?: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  const { error } = await supabase
    .from("installers")
    .update({ is_active: !isActive })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/installers");
  return { success: true };
}
