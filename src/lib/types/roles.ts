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
 * Extract user role from Supabase user JWT claims.
 * Falls back to 'saljare' if role is not set.
 */
export function getUserRole(user: User | null): UserRole {
  if (!user) return "saljare";
  return (user.app_metadata?.user_role as UserRole) || "saljare";
}

/**
 * Check if user has admin role.
 */
export function isAdmin(user: User | null): boolean {
  return getUserRole(user) === "admin";
}
