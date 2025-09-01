// Database-specific types for Supabase integration

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          user_id: string;
          role: 'student' | 'delivery_partner' | 'admin';
          full_name: string;
          phone_number: string | null;
          default_address: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
          // Delivery partner specific fields
          vehicle_type: string | null;
          vehicle_license: string | null;
          earnings_total_cents: number;
          rating_average: number | null;
          rating_count: number;
          // Student specific fields
          student_id: string | null;
          graduation_year: number | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          role: 'student' | 'delivery_partner' | 'admin';
          full_name: string;
          phone_number?: string | null;
          default_address?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
          vehicle_type?: string | null;
          vehicle_license?: string | null;
          earnings_total_cents?: number;
          rating_average?: number | null;
          rating_count?: number;
          student_id?: string | null;
          graduation_year?: number | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          role?: 'student' | 'delivery_partner' | 'admin';
          full_name?: string;
          phone_number?: string | null;
          default_address?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
          vehicle_type?: string | null;
          vehicle_license?: string | null;
          earnings_total_cents?: number;
          rating_average?: number | null;
          rating_count?: number;
          student_id?: string | null;
          graduation_year?: number | null;
        };
      };
      venues: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          address: string;
          latitude: number | null;
          longitude: number | null;
          phone_number: string | null;
          operating_hours: Record<string, { open: string; close: string }>;
          is_active: boolean;
          image_path: string | null;
          cuisine_type: string | null;
          average_prep_time_minutes: number | null;
          rating_average: number | null;
          rating_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          address: string;
          latitude?: number | null;
          longitude?: number | null;
          phone_number?: string | null;
          operating_hours: Record<string, { open: string; close: string }>;
          is_active?: boolean;
          image_path?: string | null;
          cuisine_type?: string | null;
          average_prep_time_minutes?: number | null;
          rating_average?: number | null;
          rating_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          address?: string;
          latitude?: number | null;
          longitude?: number | null;
          phone_number?: string | null;
          operating_hours?: Record<string, { open: string; close: string }>;
          is_active?: boolean;
          image_path?: string | null;
          cuisine_type?: string | null;
          average_prep_time_minutes?: number | null;
          rating_average?: number | null;
          rating_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      menu_items: {
        Row: {
          id: string;
          venue_id: string;
          name: string;
          description: string | null;
          price_cents: number;
          category: string;
          is_available: boolean;
          image_path: string | null;
          dietary_tags: string[];
          allergen_info: string[] | null;
          prep_time_minutes: number | null;
          calories: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          venue_id: string;
          name: string;
          description?: string | null;
          price_cents: number;
          category: string;
          is_available?: boolean;
          image_path?: string | null;
          dietary_tags?: string[];
          allergen_info?: string[] | null;
          prep_time_minutes?: number | null;
          calories?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          venue_id?: string;
          name?: string;
          description?: string | null;
          price_cents?: number;
          category?: string;
          is_available?: boolean;
          image_path?: string | null;
          dietary_tags?: string[];
          allergen_info?: string[] | null;
          prep_time_minutes?: number | null;
          calories?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          student_id: string;
          venue_id: string;
          delivery_partner_id: string | null;
          items: any; // JSON field
          subtotal_cents: number;
          delivery_fee_cents: number;
          tax_cents: number;
          tip_cents: number | null;
          total_cents: number;
          status: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
          delivery_address: string;
          delivery_instructions: string | null;
          payment_status: 'pending' | 'approved' | 'failed' | 'refunded';
          estimated_delivery_time: string | null;
          actual_delivery_time: string | null;
          pickup_time: string | null;
          created_at: string;
          updated_at: string;
          delivered_at: string | null;
          cancelled_at: string | null;
          cancellation_reason: string | null;
        };
        Insert: {
          id?: string;
          student_id: string;
          venue_id: string;
          delivery_partner_id?: string | null;
          items: any;
          subtotal_cents: number;
          delivery_fee_cents: number;
          tax_cents: number;
          tip_cents?: number | null;
          total_cents: number;
          status?: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
          delivery_address: string;
          delivery_instructions?: string | null;
          payment_status?: 'pending' | 'approved' | 'failed' | 'refunded';
          estimated_delivery_time?: string | null;
          actual_delivery_time?: string | null;
          pickup_time?: string | null;
          created_at?: string;
          updated_at?: string;
          delivered_at?: string | null;
          cancelled_at?: string | null;
          cancellation_reason?: string | null;
        };
        Update: {
          id?: string;
          student_id?: string;
          venue_id?: string;
          delivery_partner_id?: string | null;
          items?: any;
          subtotal_cents?: number;
          delivery_fee_cents?: number;
          tax_cents?: number;
          tip_cents?: number | null;
          total_cents?: number;
          status?: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
          delivery_address?: string;
          delivery_instructions?: string | null;
          payment_status?: 'pending' | 'approved' | 'failed' | 'refunded';
          estimated_delivery_time?: string | null;
          actual_delivery_time?: string | null;
          pickup_time?: string | null;
          created_at?: string;
          updated_at?: string;
          delivered_at?: string | null;
          cancelled_at?: string | null;
          cancellation_reason?: string | null;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      user_role_enum: 'student' | 'delivery_partner' | 'admin';
      order_status_enum: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
      payment_status_enum: 'pending' | 'approved' | 'failed' | 'refunded';
    };
  };
}

// Type helpers for Supabase operations
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];