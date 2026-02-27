import type { User } from "@supabase/supabase-js";

export type UserRole = "admin" | "saljare";

export interface Profile {
  id: string;
  namn: string;
  email: string;
  role: UserRole;
  provision_model: "100" | "50";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Full pricing chain visible only to admins.
 * Includes purchase price, installer fee, PK margin, and coverage ratios.
 */
export interface AdminProductDTO {
  id: string;
  name: string;
  type: string;
  brand: string | null;
  purchase_price: number; // Inkopspris (ore)
  installer_fee: number; // Installatorsarvode (ore)
  pk_margin: number; // PK-marginal (ore)
  customer_price: number; // Kundpris (ore)
  tb_percent: number; // Tackningsbidrag % (calculated)
  tb_kr: number; // Tackningsbidrag kr (calculated, ore)
}

/**
 * Customer-facing product data for salespeople.
 * Excludes all cost/margin information.
 */
export interface SalespersonProductDTO {
  id: string;
  name: string;
  type: string;
  brand: string | null;
  customer_price: number; // Kundpris (ore)
}

/**
 * Extract user role from Supabase user object.
 * Checks app_metadata.user_role (set by admin API and custom access token hook),
 * then user_metadata.role (set during user creation), then defaults to 'saljare'.
 */
export function getUserRole(user: User | null): UserRole {
  if (!user) return "saljare";
  const role =
    (user.app_metadata?.user_role as UserRole) ||
    (user.user_metadata?.role as UserRole) ||
    "saljare";
  return role === "admin" ? "admin" : "saljare";
}

/**
 * Check if user has admin role.
 */
export function isAdmin(user: User | null): boolean {
  return getUserRole(user) === "admin";
}
