import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import 'react-native-url-polyfill/auto';

// Get Supabase configuration from environment variables
const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Supabase URL and Anon Key are required. Please check your environment variables or app.config.js'
  );
}

// Create Supabase client with optimized configuration
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Enable automatic token refresh
    autoRefreshToken: true,
    // Persist session in secure storage
    persistSession: true,
    // Detect session from URL (for deep linking)
    detectSessionInUrl: false,
    // Storage configuration for React Native
    storage: undefined, // Will use default AsyncStorage
  },
  realtime: {
    // Enable realtime subscriptions
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    headers: {
      'X-Client-Info': 'university-eats-mobile',
    },
  },
});

// Database type definitions for better TypeScript support
export type Database = {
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
          student_id: string | null;
          graduation_year: number | null;
          vehicle_type: string | null;
          vehicle_license: string | null;
          earnings_total_cents: number;
          rating_average: number | null;
          rating_count: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          role?: 'student' | 'delivery_partner' | 'admin';
          full_name: string;
          phone_number?: string | null;
          default_address?: string | null;
          student_id?: string | null;
          graduation_year?: number | null;
          vehicle_type?: string | null;
          vehicle_license?: string | null;
          earnings_total_cents?: number;
          rating_average?: number | null;
          rating_count?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          role?: 'student' | 'delivery_partner' | 'admin';
          full_name?: string;
          phone_number?: string | null;
          default_address?: string | null;
          student_id?: string | null;
          graduation_year?: number | null;
          vehicle_type?: string | null;
          vehicle_license?: string | null;
          earnings_total_cents?: number;
          rating_average?: number | null;
          rating_count?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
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
          operating_hours: any | null; // JSON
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
          operating_hours?: any | null;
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
          operating_hours?: any | null;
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
          items: any; // JSON
          subtotal_cents: number;
          delivery_fee_cents: number;
          tax_cents: number;
          tip_cents: number;
          total_cents: number;
          status: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
          delivery_address: string;
          delivery_instructions: string | null;
          payment_status: 'pending' | 'approved' | 'failed' | 'refunded';
          estimated_delivery_time: string | null;
          actual_delivery_time: string | null;
          pickup_time: string | null;
          delivered_at: string | null;
          cancelled_at: string | null;
          cancellation_reason: string | null;
          created_at: string;
          updated_at: string;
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
          tip_cents?: number;
          total_cents: number;
          status?: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
          delivery_address: string;
          delivery_instructions?: string | null;
          payment_status?: 'pending' | 'approved' | 'failed' | 'refunded';
          estimated_delivery_time?: string | null;
          actual_delivery_time?: string | null;
          pickup_time?: string | null;
          delivered_at?: string | null;
          cancelled_at?: string | null;
          cancellation_reason?: string | null;
          created_at?: string;
          updated_at?: string;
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
          tip_cents?: number;
          total_cents?: number;
          status?: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
          delivery_address?: string;
          delivery_instructions?: string | null;
          payment_status?: 'pending' | 'approved' | 'failed' | 'refunded';
          estimated_delivery_time?: string | null;
          actual_delivery_time?: string | null;
          pickup_time?: string | null;
          delivered_at?: string | null;
          cancelled_at?: string | null;
          cancellation_reason?: string | null;
          created_at?: string;
          updated_at?: string;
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
      user_role: 'student' | 'delivery_partner' | 'admin';
      order_status: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
      payment_status: 'pending' | 'approved' | 'failed' | 'refunded';
      dietary_tag: 'vegetarian' | 'vegan' | 'gluten_free' | 'dairy_free' | 'nut_free' | 'halal' | 'kosher' | 'spicy' | 'organic';
    };
  };
};

// Export typed client
export type SupabaseClient = typeof supabase;