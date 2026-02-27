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
          created_at?: string;
          updated_at?: string;
        };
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
      };
    };
    Views: {
      customer_prices: {
        Row: {
          product_id: string;
          installer_id: string;
          customer_price: number;
        };
      };
    };
    Enums: {
      product_type: ProductType;
    };
  };
}
