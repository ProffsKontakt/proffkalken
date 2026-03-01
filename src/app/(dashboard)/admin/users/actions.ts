"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUserRole } from "@/lib/types/roles";
import type { Profile } from "@/lib/types/roles";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const createUserSchema = z.object({
  namn: z.string().min(2, "Namn måste vara minst 2 tecken"),
  email: z.string().email("Ogiltig e-postadress"),
  password: z.string().min(8, "Lösenord måste vara minst 8 tecken"),
  role: z.enum(["admin", "saljare"], {
    message: "Roll måste vara Admin eller Säljare",
  }),
  provision_model: z.enum(["100", "50"], {
    message: "Provisionsmodell måste vara 100% eller 50%",
  }),
});

const resetPasswordSchema = z.object({
  password: z.string().min(8, "Lösenord måste vara minst 8 tecken"),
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

  const role = getUserRole(user);
  if (role !== "admin") redirect("/");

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
// Server actions
// ---------------------------------------------------------------------------

export async function getUsers(): Promise<Profile[]> {
  const { supabase } = await requireAdminFast();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, namn, email, role, provision_model, is_active, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getUsers error:", error.message);
    return [];
  }

  return (data ?? []) as Profile[];
}

export async function createUser(
  formData: FormData
): Promise<{ success?: boolean; error?: string; fieldErrors?: Record<string, string[]> }> {
  await requireAdmin();

  const raw = {
    namn: formData.get("namn") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    role: formData.get("role") as string,
    provision_model: formData.get("provision_model") as string,
  };

  const validation = createUserSchema.safeParse(raw);

  if (!validation.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of validation.error.issues) {
      const key = String(issue.path[0]);
      if (!fieldErrors[key]) fieldErrors[key] = [];
      fieldErrors[key].push(issue.message);
    }
    return { error: "Valideringsfel", fieldErrors };
  }

  const { namn, email, password, role, provision_model } = validation.data;

  const adminClient = createAdminClient();
  const { error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { namn, role, provision_model },
    app_metadata: { user_role: role },
  });

  if (error) {
    // Map common Supabase errors to Swedish messages
    if (error.message.includes("already been registered")) {
      return { error: "En användare med denna e-postadress finns redan" };
    }
    return { error: error.message };
  }

  revalidatePath("/admin/users");
  return { success: true };
}

export async function toggleUserActive(
  userId: string,
  isActive: boolean
): Promise<{ success?: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  const adminClient = createAdminClient();

  // Ban/unban the auth user
  if (isActive) {
    // Deactivate: ban for 100 years
    const { error: banError } = await adminClient.auth.admin.updateUserById(
      userId,
      { ban_duration: "876600h" }
    );
    if (banError) return { error: banError.message };
  } else {
    // Reactivate: remove ban
    const { error: unbanError } = await adminClient.auth.admin.updateUserById(
      userId,
      { ban_duration: "none" }
    );
    if (unbanError) return { error: unbanError.message };
  }

  // Update the profiles table
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ is_active: !isActive })
    .eq("id", userId);

  if (profileError) return { error: profileError.message };

  revalidatePath("/admin/users");
  return { success: true };
}

export async function resetUserPassword(
  userId: string,
  newPassword: string
): Promise<{ success?: boolean; error?: string }> {
  await requireAdmin();

  const validation = resetPasswordSchema.safeParse({ password: newPassword });
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient.auth.admin.updateUserById(userId, {
    password: newPassword,
  });

  if (error) return { error: error.message };

  return { success: true };
}
