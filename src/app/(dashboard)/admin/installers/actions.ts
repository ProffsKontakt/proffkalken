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
  const { supabase, user } = await getAuth();
  if (!user) redirect("/login");
  if (getUserRole(user) !== "admin") redirect("/");
  return { supabase, user };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

interface Installer {
  id: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export async function getInstallers(): Promise<Installer[]> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("installers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getInstallers error:", error.message);
    return [];
  }

  return (data ?? []) as Installer[];
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

export async function createInstaller(
  formData: FormData
): Promise<{ success?: boolean; error?: string }> {
  await requireAdmin();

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

  const admin = createAdminClient();
  const { error } = await admin.from("installers").insert(validation.data);

  if (error) return { error: error.message };

  revalidatePath("/admin/installers");
  return { success: true };
}

export async function toggleInstallerActive(
  id: string,
  isActive: boolean
): Promise<{ success?: boolean; error?: string }> {
  await requireAdmin();

  const admin = createAdminClient();
  const { error } = await admin
    .from("installers")
    .update({ is_active: !isActive })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/installers");
  return { success: true };
}
