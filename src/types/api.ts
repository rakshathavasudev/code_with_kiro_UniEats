// API-specific types for Edge Functions and external services

import { Order, OrderStatus, UserRole, Location, MenuItemOption } from '../types';

// =============================================================================
// EDGE FUNCTION REQUEST/RESPONSE TYPES
// =============================================================================

export interface EdgeFunctionResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// Order Management Edge Functions
export interface CreateOrderEdgeFunctionRequest {
  venue_id: string;
  items: {
    menu_item_id: string;
    quantity: number;
    special_instructions?: string;
    selected_options?: MenuItemOption[];
  }[];
  delivery_address: string;
  delivery_instructions?: string;
  tip_cents?: number;
}

export interface CreateOrderEdgeFunctionResponse extends EdgeFunctionResponse<{
  order: Order;
  estimated_delivery_time: string;
  payment_required: boolean;
}> {}

export interface AcceptOrderEdgeFunctionRequest {
  order_id: string;
  delivery_partner_id: string;
  estimated_pickup_time?: string;
}

export interface AcceptOrderEdgeFunctionResponse extends EdgeFunctionResponse<{
  order: Order;
  success: boolean;
}> {}

export interface UpdateOrderStatusEdgeFunctionRequest {
  order_id: string;
  status: OrderStatus;
  delivery_partner_id: string;
  location?: Location;
  notes?: string;
}

export interface UpdateOrderStatusEdgeFunctionResponse extends EdgeFunctionResponse<{
  order: Order;
  next_status_options: OrderStatus[];
}> {}

// User Management Edge Functions
export interface CreateUserProfileEdgeFunctionRequest {
  user_id: string;
  role: UserRole;
  full_name: string;
  phone_number?: string;
  additional_data?: Record<string, any>;
}

export interface CreateUserProfileEdgeFunctionResponse extends EdgeFunctionResponse<{
  profile: any; // UserProfile type
}> {}

// Notification Edge Functions
export interface SendNotificationEdgeFunctionRequest {
  user_ids: string[];
  title: string;
  body: string;
  data?: Record<string, any>;
  type: 'order_status' | 'delivery_update' | 'promotion' | 'general';
}

export interface SendNotificationEdgeFunctionResponse extends EdgeFunctionResponse<{
  sent_count: number;
  failed_count: number;
  failed_user_ids?: string[];
}> {}

// =============================================================================
// EXTERNAL API TYPES
// =============================================================================

// Google Maps API Types
export interface GoogleMapsGeocodingResponse {
  results: {
    formatted_address: string;
    geometry: {
      location: {
        lat: number;
        lng: number;
      };
    };
    place_id: string;
  }[];
  status: string;
}

export interface GoogleMapsDirectionsResponse {
  routes: {
    legs: {
      distance: {
        text: string;
        value: number;
      };
      duration: {
        text: string;
        value: number;
      };
    }[];
  }[];
  status: string;
}

// Push Notification Service Types
export interface ExpoPushMessage {
  to: string | string[];
  sound?: 'default' | null;
  title?: string;
  subtitle?: string;
  body?: string;
  data?: Record<string, any>;
  ttl?: number;
  expiration?: number;
  priority?: 'default' | 'normal' | 'high';
  badge?: number;
  channelId?: string;
}

export interface ExpoPushTicket {
  id?: string;
  status: 'ok' | 'error';
  message?: string;
  details?: {
    error?: 'DeviceNotRegistered' | 'InvalidCredentials' | 'MessageTooBig' | 'MessageRateExceeded';
  };
}

// =============================================================================
// WEBHOOK TYPES
// =============================================================================

export interface WebhookPayload<T = any> {
  event: string;
  data: T;
  timestamp: string;
  signature?: string;
}

export interface OrderStatusWebhookPayload extends WebhookPayload<{
  order_id: string;
  old_status: OrderStatus;
  new_status: OrderStatus;
  delivery_partner_id?: string;
  location?: Location;
}> {
  event: 'order.status_changed';
}

export interface PaymentWebhookPayload extends WebhookPayload<{
  order_id: string;
  payment_status: 'approved' | 'failed' | 'refunded';
  amount_cents: number;
  transaction_id?: string;
}> {
  event: 'payment.status_changed';
}

// =============================================================================
// ANALYTICS API TYPES
// =============================================================================

export interface AnalyticsEventPayload {
  event_name: string;
  user_id?: string;
  session_id?: string;
  properties: Record<string, any>;
  timestamp: string;
  platform: 'ios' | 'android' | 'web';
  app_version: string;
}

export interface AnalyticsMetrics {
  total_orders: number;
  active_users: number;
  average_order_value_cents: number;
  delivery_success_rate: number;
  average_delivery_time_minutes: number;
  top_venues: Array<{
    venue_id: string;
    venue_name: string;
    order_count: number;
  }>;
  user_retention: {
    day_1: number;
    day_7: number;
    day_30: number;
  };
}

// =============================================================================
// SEARCH AND FILTERING TYPES
// =============================================================================

export interface SearchRequest {
  query: string;
  filters?: {
    venue_ids?: string[];
    categories?: string[];
    dietary_tags?: string[];
    price_range?: {
      min_cents: number;
      max_cents: number;
    };
    location?: {
      latitude: number;
      longitude: number;
      radius_km: number;
    };
  };
  sort?: {
    field: 'name' | 'price' | 'rating' | 'distance' | 'prep_time';
    order: 'asc' | 'desc';
  };
  pagination?: {
    page: number;
    limit: number;
  };
}

export interface SearchResponse<T> {
  results: T[];
  total_count: number;
  page: number;
  limit: number;
  has_more: boolean;
  facets?: {
    categories: Array<{ name: string; count: number }>;
    dietary_tags: Array<{ name: string; count: number }>;
    price_ranges: Array<{ range: string; count: number }>;
  };
}