export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      credit_payments: {
        Row: {
          amount_paid: number;
          customer_credit_id: string;
          id: string;
          paid_at: string;
        };
        Insert: {
          amount_paid: number;
          customer_credit_id: string;
          id?: string;
          paid_at?: string;
        };
        Update: {
          amount_paid?: number;
          customer_credit_id?: string;
          id?: string;
          paid_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "credit_payments_customer_credit_id_fkey";
            columns: ["customer_credit_id"];
            isOneToOne: false;
            referencedRelation: "customer_credit";
            referencedColumns: ["id"];
          },
        ];
      };
      customer_credit: {
        Row: {
          created_at: string;
          customer_name: string;
          customer_phone: string | null;
          id: string;
          shop_id: string;
          total_outstanding: number;
        };
        Insert: {
          created_at?: string;
          customer_name: string;
          customer_phone?: string | null;
          id?: string;
          shop_id: string;
          total_outstanding?: number;
        };
        Update: {
          created_at?: string;
          customer_name?: string;
          customer_phone?: string | null;
          id?: string;
          shop_id?: string;
          total_outstanding?: number;
        };
        Relationships: [
          {
            foreignKeyName: "customer_credit_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      ingredient_purchases: {
        Row: {
          cost_per_unit: number;
          id: string;
          ingredient_id: string;
          purchased_at: string;
          quantity: number;
          total_cost: number;
          vendor_id: string | null;
        };
        Insert: {
          cost_per_unit: number;
          id?: string;
          ingredient_id: string;
          purchased_at?: string;
          quantity: number;
          total_cost: number;
          vendor_id?: string | null;
        };
        Update: {
          cost_per_unit?: number;
          id?: string;
          ingredient_id?: string;
          purchased_at?: string;
          quantity?: number;
          total_cost?: number;
          vendor_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ingredient_purchases_ingredient_id_fkey";
            columns: ["ingredient_id"];
            isOneToOne: false;
            referencedRelation: "ingredients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ingredient_purchases_vendor_id_fkey";
            columns: ["vendor_id"];
            isOneToOne: false;
            referencedRelation: "vendors";
            referencedColumns: ["id"];
          },
        ];
      };
      ingredients: {
        Row: {
          average_cost_per_unit: number | null;
          created_at: string;
          current_stock: number;
          id: string;
          ingredient_name_en: string;
          ingredient_name_hi: string | null;
          ingredient_name_mr: string | null;
          low_stock_alert_threshold: number | null;
          shop_id: string;
          unit: string;
        };
        Insert: {
          average_cost_per_unit?: number | null;
          created_at?: string;
          current_stock?: number;
          id?: string;
          ingredient_name_en: string;
          ingredient_name_hi?: string | null;
          ingredient_name_mr?: string | null;
          low_stock_alert_threshold?: number | null;
          shop_id: string;
          unit: string;
        };
        Update: {
          average_cost_per_unit?: number | null;
          created_at?: string;
          current_stock?: number;
          id?: string;
          ingredient_name_en?: string;
          ingredient_name_hi?: string | null;
          ingredient_name_mr?: string | null;
          low_stock_alert_threshold?: number | null;
          shop_id?: string;
          unit?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ingredients_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_items: {
        Row: {
          category: string | null;
          created_at: string;
          display_order: number;
          id: string;
          is_active: boolean;
          is_available: boolean;
          item_name_en: string;
          item_name_hi: string | null;
          item_name_mr: string | null;
          photo_url: string | null;
          price: number;
          shop_id: string;
          updated_at: string;
        };
        Insert: {
          category?: string | null;
          created_at?: string;
          display_order?: number;
          id?: string;
          is_active?: boolean;
          is_available?: boolean;
          item_name_en: string;
          item_name_hi?: string | null;
          item_name_mr?: string | null;
          photo_url?: string | null;
          price: number;
          shop_id: string;
          updated_at?: string;
        };
        Update: {
          category?: string | null;
          created_at?: string;
          display_order?: number;
          id?: string;
          is_active?: boolean;
          is_available?: boolean;
          item_name_en?: string;
          item_name_hi?: string | null;
          item_name_mr?: string | null;
          photo_url?: string | null;
          price?: number;
          shop_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_items_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications_log: {
        Row: {
          id: string;
          read: boolean;
          sent_at: string;
          shop_id: string;
          type: string | null;
          user_id: string | null;
        };
        Insert: {
          id?: string;
          read?: boolean;
          sent_at?: string;
          shop_id: string;
          type?: string | null;
          user_id?: string | null;
        };
        Update: {
          id?: string;
          read?: boolean;
          sent_at?: string;
          shop_id?: string;
          type?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_log_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_log_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: string;
          menu_item_id: string;
          order_id: string;
          price_at_order: number;
          quantity: number;
        };
        Insert: {
          id?: string;
          menu_item_id: string;
          order_id: string;
          price_at_order: number;
          quantity: number;
        };
        Update: {
          id?: string;
          menu_item_id?: string;
          order_id?: string;
          price_at_order?: number;
          quantity?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_menu_item_id_fkey";
            columns: ["menu_item_id"];
            isOneToOne: false;
            referencedRelation: "menu_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          created_at: string;
          created_by_user_id: string | null;
          created_via: string | null;
          customer_name: string | null;
          customer_phone: string | null;
          id: string;
          order_number: number;
          payment_mode: string | null;
          shop_id: string;
          table_order_id: string | null;
          total_amount: number;
        };
        Insert: {
          created_at?: string;
          created_by_user_id?: string | null;
          created_via?: string | null;
          customer_name?: string | null;
          customer_phone?: string | null;
          id?: string;
          order_number: number;
          payment_mode?: string | null;
          shop_id: string;
          table_order_id?: string | null;
          total_amount: number;
        };
        Update: {
          created_at?: string;
          created_by_user_id?: string | null;
          created_via?: string | null;
          customer_name?: string | null;
          customer_phone?: string | null;
          id?: string;
          order_number?: number;
          payment_mode?: string | null;
          shop_id?: string;
          table_order_id?: string | null;
          total_amount?: number;
        };
        Relationships: [
          {
            foreignKeyName: "orders_created_by_user_id_fkey";
            columns: ["created_by_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_table_order_id_fkey";
            columns: ["table_order_id"];
            isOneToOne: false;
            referencedRelation: "table_orders";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string | null;
          id: string;
          phone: string;
          preferred_language: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          full_name?: string | null;
          id: string;
          phone: string;
          preferred_language?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string | null;
          id?: string;
          phone?: string;
          preferred_language?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      recipe_ingredients: {
        Row: {
          id: string;
          ingredient_id: string;
          menu_item_id: string;
          quantity_used: number;
        };
        Insert: {
          id?: string;
          ingredient_id: string;
          menu_item_id: string;
          quantity_used: number;
        };
        Update: {
          id?: string;
          ingredient_id?: string;
          menu_item_id?: string;
          quantity_used?: number;
        };
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_ingredient_id_fkey";
            columns: ["ingredient_id"];
            isOneToOne: false;
            referencedRelation: "ingredients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recipe_ingredients_menu_item_id_fkey";
            columns: ["menu_item_id"];
            isOneToOne: false;
            referencedRelation: "menu_items";
            referencedColumns: ["id"];
          },
        ];
      };
      shop_members: {
        Row: {
          accepted_at: string | null;
          id: string;
          invited_at: string;
          invited_phone: string | null;
          is_active: boolean;
          role: Database["public"]["Enums"]["app_role"];
          shop_id: string;
          staff_id: string | null;
          user_id: string | null;
        };
        Insert: {
          accepted_at?: string | null;
          id?: string;
          invited_at?: string;
          invited_phone?: string | null;
          is_active?: boolean;
          role: Database["public"]["Enums"]["app_role"];
          shop_id: string;
          staff_id?: string | null;
          user_id?: string | null;
        };
        Update: {
          accepted_at?: string | null;
          id?: string;
          invited_at?: string;
          invited_phone?: string | null;
          is_active?: boolean;
          role?: Database["public"]["Enums"]["app_role"];
          shop_id?: string;
          staff_id?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "shop_members_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shop_members_staff_fk";
            columns: ["staff_id"];
            isOneToOne: false;
            referencedRelation: "staff";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shop_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      shops: {
        Row: {
          created_at: string;
          id: string;
          owner_id: string;
          public_menu_slug: string;
          shop_name: string;
          trial_started_at: string;
          updated_at: string;
          whatsapp_number: string | null;
          upi_id: string | null;
          social_instagram: string | null;
          social_facebook: string | null;
          social_website: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          owner_id: string;
          public_menu_slug: string;
          shop_name: string;
          trial_started_at?: string;
          updated_at?: string;
          whatsapp_number?: string | null;
          upi_id?: string | null;
          social_instagram?: string | null;
          social_facebook?: string | null;
          social_website?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          owner_id?: string;
          public_menu_slug?: string;
          shop_name?: string;
          trial_started_at?: string;
          updated_at?: string;
          whatsapp_number?: string | null;
          upi_id?: string | null;
          social_instagram?: string | null;
          social_facebook?: string | null;
          social_website?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "shops_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      staff: {
        Row: {
          created_at: string;
          id: string;
          monthly_salary: number | null;
          phone: string | null;
          role: string | null;
          shop_id: string;
          staff_name: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          monthly_salary?: number | null;
          phone?: string | null;
          role?: string | null;
          shop_id: string;
          staff_name: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          monthly_salary?: number | null;
          phone?: string | null;
          role?: string | null;
          shop_id?: string;
          staff_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "staff_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      staff_advances: {
        Row: {
          amount: number;
          given_at: string;
          id: string;
          note: string | null;
          staff_id: string;
        };
        Insert: {
          amount: number;
          given_at?: string;
          id?: string;
          note?: string | null;
          staff_id: string;
        };
        Update: {
          amount?: number;
          given_at?: string;
          id?: string;
          note?: string | null;
          staff_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "staff_advances_staff_id_fkey";
            columns: ["staff_id"];
            isOneToOne: false;
            referencedRelation: "staff";
            referencedColumns: ["id"];
          },
        ];
      };
      staff_attendance: {
        Row: {
          date: string;
          id: string;
          staff_id: string;
          status: string | null;
        };
        Insert: {
          date: string;
          id?: string;
          staff_id: string;
          status?: string | null;
        };
        Update: {
          date?: string;
          id?: string;
          staff_id?: string;
          status?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "staff_attendance_staff_id_fkey";
            columns: ["staff_id"];
            isOneToOne: false;
            referencedRelation: "staff";
            referencedColumns: ["id"];
          },
        ];
      };
      table_order_items: {
        Row: {
          added_at: string;
          added_by_user_id: string | null;
          id: string;
          menu_item_id: string;
          quantity: number;
          special_note: string | null;
          status: string;
          table_order_id: string;
        };
        Insert: {
          added_at?: string;
          added_by_user_id?: string | null;
          id?: string;
          menu_item_id: string;
          quantity: number;
          special_note?: string | null;
          status?: string;
          table_order_id: string;
        };
        Update: {
          added_at?: string;
          added_by_user_id?: string | null;
          id?: string;
          menu_item_id?: string;
          quantity?: number;
          special_note?: string | null;
          status?: string;
          table_order_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "table_order_items_added_by_user_id_fkey";
            columns: ["added_by_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "table_order_items_menu_item_id_fkey";
            columns: ["menu_item_id"];
            isOneToOne: false;
            referencedRelation: "menu_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "table_order_items_table_order_id_fkey";
            columns: ["table_order_id"];
            isOneToOne: false;
            referencedRelation: "table_orders";
            referencedColumns: ["id"];
          },
        ];
      };
      table_orders: {
        Row: {
          closed_at: string | null;
          id: string;
          opened_at: string;
          shop_id: string;
          status: string;
          table_id: string;
          waiter_user_id: string | null;
        };
        Insert: {
          closed_at?: string | null;
          id?: string;
          opened_at?: string;
          shop_id: string;
          status?: string;
          table_id: string;
          waiter_user_id?: string | null;
        };
        Update: {
          closed_at?: string | null;
          id?: string;
          opened_at?: string;
          shop_id?: string;
          status?: string;
          table_id?: string;
          waiter_user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "table_orders_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "table_orders_table_id_fkey";
            columns: ["table_id"];
            isOneToOne: false;
            referencedRelation: "tables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "table_orders_waiter_user_id_fkey";
            columns: ["waiter_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      tables: {
        Row: {
          capacity: number | null;
          created_at: string;
          id: string;
          shop_id: string;
          status: string;
          table_number: string;
        };
        Insert: {
          capacity?: number | null;
          created_at?: string;
          id?: string;
          shop_id: string;
          status?: string;
          table_number: string;
        };
        Update: {
          capacity?: number | null;
          created_at?: string;
          id?: string;
          shop_id?: string;
          status?: string;
          table_number?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tables_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      vendor_transactions: {
        Row: {
          amount: number;
          id: string;
          note: string | null;
          transaction_date: string;
          type: string | null;
          vendor_id: string;
        };
        Insert: {
          amount: number;
          id?: string;
          note?: string | null;
          transaction_date?: string;
          type?: string | null;
          vendor_id: string;
        };
        Update: {
          amount?: number;
          id?: string;
          note?: string | null;
          transaction_date?: string;
          type?: string | null;
          vendor_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vendor_transactions_vendor_id_fkey";
            columns: ["vendor_id"];
            isOneToOne: false;
            referencedRelation: "vendors";
            referencedColumns: ["id"];
          },
        ];
      };
      vendors: {
        Row: {
          created_at: string;
          id: string;
          phone: string | null;
          shop_id: string;
          total_outstanding: number;
          vendor_name: string;
          vendor_type: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          phone?: string | null;
          shop_id: string;
          total_outstanding?: number;
          vendor_name: string;
          vendor_type?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          phone?: string | null;
          shop_id?: string;
          total_outstanding?: number;
          vendor_name?: string;
          vendor_type?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "vendors_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      wastage_log: {
        Row: {
          estimated_cost: number | null;
          id: string;
          logged_at: string;
          logged_by_user_id: string | null;
          note: string | null;
          photo_url: string | null;
          shop_id: string;
        };
        Insert: {
          estimated_cost?: number | null;
          id?: string;
          logged_at?: string;
          logged_by_user_id?: string | null;
          note?: string | null;
          photo_url?: string | null;
          shop_id: string;
        };
        Update: {
          estimated_cost?: number | null;
          id?: string;
          logged_at?: string;
          logged_by_user_id?: string | null;
          note?: string | null;
          photo_url?: string | null;
          shop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "wastage_log_logged_by_user_id_fkey";
            columns: ["logged_by_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "wastage_log_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      credit_shop: { Args: { _cid: string }; Returns: string };
      ingredient_shop: { Args: { _iid: string }; Returns: string };
      is_shop_member: {
        Args: {
          _role?: Database["public"]["Enums"]["app_role"];
          _shop_id: string;
        };
        Returns: boolean;
      };
      is_shop_owner: { Args: { _shop_id: string }; Returns: boolean };
      menu_item_shop: { Args: { _mid: string }; Returns: string };
      order_shop: { Args: { _oid: string }; Returns: string };
      staff_shop: { Args: { _sid: string }; Returns: string };
      table_order_shop: { Args: { _toid: string }; Returns: string };
      vendor_shop: { Args: { _vid: string }; Returns: string };
    };
    Enums: {
      app_role: "owner" | "waiter";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["owner", "waiter"],
    },
  },
} as const;
