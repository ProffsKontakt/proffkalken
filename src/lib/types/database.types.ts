export type ProductType =
  | "batteri"
  | "solpanel"
  | "vaxelriktare"
  | "smartmatare"
  | "kablage"
  | "montagesystem"
  | "extrakomponent";

export type QuoteStatus = "draft" | "sent" | "accepted" | "rejected";
export type CustomerType = "privatperson" | "foretag";
export type UserRole = "admin" | "saljare";
export type ProvisionModel = "100" | "50";
export type OfferMode = "legacy" | "tiered";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          namn: string;
          email: string;
          role: UserRole;
          provision_model: ProvisionModel;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          namn: string;
          email: string;
          role?: UserRole;
          provision_model?: ProvisionModel;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          namn?: string;
          email?: string;
          role?: UserRole;
          provision_model?: ProvisionModel;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      installers: {
        Row: {
          id: string;
          name: string;
          contact_person: string | null;
          email: string | null;
          phone: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          contact_person?: string | null;
          email?: string | null;
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          contact_person?: string | null;
          email?: string | null;
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          name: string;
          type: ProductType;
          brand: string | null;
          capacity_kwh: number | null;
          watt_per_panel: number | null;
          description: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type: ProductType;
          brand?: string | null;
          capacity_kwh?: number | null;
          watt_per_panel?: number | null;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          type?: ProductType;
          brand?: string | null;
          capacity_kwh?: number | null;
          watt_per_panel?: number | null;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      product_prices: {
        Row: {
          id: string;
          product_id: string;
          installer_id: string;
          purchase_price: number;
          installer_fee: number;
          pk_margin: number;
          customer_price: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          installer_id: string;
          purchase_price?: number;
          installer_fee?: number;
          pk_margin?: number;
          customer_price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          installer_id?: string;
          purchase_price?: number;
          installer_fee?: number;
          pk_margin?: number;
          customer_price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_prices_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_prices_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
        ];
      };
      roof_types: {
        Row: {
          id: string;
          name: string;
          installation_cost: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          installation_cost?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          installation_cost?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      green_tech_rules: {
        Row: {
          id: string;
          category: string;
          deduction_percent: number;
          max_per_person: number;
          valid_from: string;
          valid_to: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          category: string;
          deduction_percent: number;
          max_per_person: number;
          valid_from?: string;
          valid_to?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          category?: string;
          deduction_percent?: number;
          max_per_person?: number;
          valid_from?: string;
          valid_to?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      quotes: {
        Row: {
          id: string;
          user_id: string;
          installer_id: string;
          customer_type: CustomerType;
          roof_type_id: string | null;
          num_owners: number;
          num_panels: number | null;
          watt_per_panel: number | null;
          system_size_kwp: number | null;
          total_customer_price: number;
          total_green_deduction: number;
          total_after_deduction: number;
          status: QuoteStatus;
          pipedrive_deal_id: string | null;
          panel_tier_id: string | null;
          battery_option_id: string | null;
          tilt_degrees: number | null;
          has_papptak: boolean | null;
          has_raspont: boolean | null;
          has_horizontal: boolean | null;
          has_scaffolding: boolean | null;
          cost_price: number | null;
          pk_markup: number | null;
          commission_amount: number | null;
          offer_mode: OfferMode | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          installer_id: string;
          customer_type?: CustomerType;
          roof_type_id?: string | null;
          num_owners?: number;
          num_panels?: number | null;
          watt_per_panel?: number | null;
          system_size_kwp?: number | null;
          total_customer_price?: number;
          total_green_deduction?: number;
          total_after_deduction?: number;
          status?: QuoteStatus;
          pipedrive_deal_id?: string | null;
          panel_tier_id?: string | null;
          battery_option_id?: string | null;
          tilt_degrees?: number | null;
          has_papptak?: boolean | null;
          has_raspont?: boolean | null;
          has_horizontal?: boolean | null;
          has_scaffolding?: boolean | null;
          cost_price?: number | null;
          pk_markup?: number | null;
          commission_amount?: number | null;
          offer_mode?: OfferMode | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          installer_id?: string;
          customer_type?: CustomerType;
          roof_type_id?: string | null;
          num_owners?: number;
          num_panels?: number | null;
          watt_per_panel?: number | null;
          system_size_kwp?: number | null;
          total_customer_price?: number;
          total_green_deduction?: number;
          total_after_deduction?: number;
          status?: QuoteStatus;
          pipedrive_deal_id?: string | null;
          panel_tier_id?: string | null;
          battery_option_id?: string | null;
          tilt_degrees?: number | null;
          has_papptak?: boolean | null;
          has_raspont?: boolean | null;
          has_horizontal?: boolean | null;
          has_scaffolding?: boolean | null;
          cost_price?: number | null;
          pk_markup?: number | null;
          commission_amount?: number | null;
          offer_mode?: OfferMode | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quotes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_roof_type_id_fkey";
            columns: ["roof_type_id"];
            isOneToOne: false;
            referencedRelation: "roof_types";
            referencedColumns: ["id"];
          },
        ];
      };
      quote_items: {
        Row: {
          id: string;
          quote_id: string;
          product_id: string;
          product_price_id: string;
          quantity: number;
          unit_customer_price: number;
          total_customer_price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          quote_id: string;
          product_id: string;
          product_price_id: string;
          quantity?: number;
          unit_customer_price?: number;
          total_customer_price?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          quote_id?: string;
          product_id?: string;
          product_price_id?: string;
          quantity?: number;
          unit_customer_price?: number;
          total_customer_price?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quote_items_quote_id_fkey";
            columns: ["quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quote_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quote_items_product_price_id_fkey";
            columns: ["product_price_id"];
            isOneToOne: false;
            referencedRelation: "product_prices";
            referencedColumns: ["id"];
          },
        ];
      };
      installer_panel_tiers: {
        Row: {
          id: string;
          installer_id: string;
          label: string;
          min_panels: number;
          max_panels: number;
          base_price: number;
          extra_panel_price: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          installer_id: string;
          label: string;
          min_panels: number;
          max_panels: number;
          base_price?: number;
          extra_panel_price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          installer_id?: string;
          label?: string;
          min_panels?: number;
          max_panels?: number;
          base_price?: number;
          extra_panel_price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "installer_panel_tiers_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
        ];
      };
      installer_panel_addons: {
        Row: {
          id: string;
          installer_id: string;
          name: string;
          price_per_panel: number;
          flat_price: number;
          is_per_panel: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          installer_id: string;
          name: string;
          price_per_panel?: number;
          flat_price?: number;
          is_per_panel?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          installer_id?: string;
          name?: string;
          price_per_panel?: number;
          flat_price?: number;
          is_per_panel?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "installer_panel_addons_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
        ];
      };
      installer_battery_options: {
        Row: {
          id: string;
          installer_id: string;
          name: string;
          description: string | null;
          base_price: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          installer_id: string;
          name: string;
          description?: string | null;
          base_price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          installer_id?: string;
          name?: string;
          description?: string | null;
          base_price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "installer_battery_options_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
        ];
      };
      installer_extra_battery_modules: {
        Row: {
          id: string;
          installer_id: string;
          name: string;
          price: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          installer_id: string;
          name: string;
          price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          installer_id?: string;
          name?: string;
          price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "installer_extra_battery_modules_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
        ];
      };
      installer_fixed_costs: {
        Row: {
          id: string;
          installer_id: string;
          name: string;
          price: number;
          included_by_default: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          installer_id: string;
          name: string;
          price?: number;
          included_by_default?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          installer_id?: string;
          name?: string;
          price?: number;
          included_by_default?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "installer_fixed_costs_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
        ];
      };
      commission_rules: {
        Row: {
          id: string;
          installer_id: string;
          provision_percent: number;
          min_quote_value: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          installer_id: string;
          provision_percent?: number;
          min_quote_value?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          installer_id?: string;
          provision_percent?: number;
          min_quote_value?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "commission_rules_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
        ];
      };
      quote_extra_modules: {
        Row: {
          id: string;
          quote_id: string;
          module_id: string;
          quantity: number;
          unit_price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          quote_id: string;
          module_id: string;
          quantity?: number;
          unit_price?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          quote_id?: string;
          module_id?: string;
          quantity?: number;
          unit_price?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      quote_addons: {
        Row: {
          id: string;
          quote_id: string;
          addon_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          quote_id: string;
          addon_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          quote_id?: string;
          addon_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      customer_prices: {
        Row: {
          product_id: string;
          installer_id: string;
          customer_price: number;
        };
        Relationships: [
          {
            foreignKeyName: "product_prices_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_prices_installer_id_fkey";
            columns: ["installer_id"];
            isOneToOne: false;
            referencedRelation: "installers";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      calculate_tiered_quote_price: {
        Args: {
          p_installer_id: string;
          p_num_panels: number;
          p_addon_ids: string[];
          p_battery_option_id: string | null;
          p_extra_module_ids: string[];
          p_customer_type: string;
          p_num_owners: number;
        };
        Returns: unknown;
      };
    };
    Enums: {
      product_type: ProductType;
    };
    CompositeTypes: Record<string, never>;
  };
}
