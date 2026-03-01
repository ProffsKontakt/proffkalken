// All monetary values in ore (1 kr = 100 ore)

export interface PanelTier {
  id: string;
  installer_id: string;
  label: string;
  min_panels: number;
  max_panels: number;
  base_price: number;
  extra_panel_price: number;
  is_active: boolean;
}

export interface PanelAddon {
  id: string;
  installer_id: string;
  name: string;
  price_per_panel: number;
  flat_price: number;
  is_per_panel: boolean;
  is_active: boolean;
}

export interface BatteryOption {
  id: string;
  installer_id: string;
  name: string;
  description: string | null;
  base_price: number;
  is_active: boolean;
}

export interface ExtraBatteryModule {
  id: string;
  installer_id: string;
  name: string;
  price: number;
  is_active: boolean;
}

export interface FixedCost {
  id: string;
  installer_id: string;
  name: string;
  price: number;
  included_by_default: boolean;
  is_active: boolean;
}

export interface TieredQuoteInput {
  installer_id: string;
  num_panels: number;
  addon_ids: string[];
  battery_option_id: string | null;
  extra_module_ids: string[];
  customer_type: "privatperson" | "foretag";
  num_owners: 1 | 2;
}

export interface TieredQuoteResult {
  tier_id: string;
  tier_label: string;
  base_price: number;
  extra_panels: number;
  extra_panels_cost: number;
  addons_cost: number;
  battery_cost: number;
  modules_cost: number;
  fixed_costs: number;
  cost_price: number;
  solar_deduction: number;
  battery_deduction: number;
  total_green_deduction: number;
  price_after_deduction: number;
  // Added by markup layer
  pk_markup?: number;
  customer_price?: number;
  customer_price_incl_vat?: number;
  customer_price_after_deduction?: number;
  customer_price_after_deduction_incl_vat?: number;
  error?: string;
}

export interface InstallerPricingData {
  tiers: PanelTier[];
  addons: PanelAddon[];
  batteryOptions: BatteryOption[];
  extraModules: ExtraBatteryModule[];
  fixedCosts: FixedCost[];
}
