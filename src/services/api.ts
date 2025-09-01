import { supabase } from './supabase';
import type { 
  Venue, 
  MenuItem, 
  Order, 
  UserProfile,
  CreateOrderRequest,
  AcceptOrderRequest,
  UpdateOrderStatusRequest,
  OrderWithDetails,
  PaginatedResponse,
  ApiResponse,
  FilterConfig,
  SortConfig
} from '@/types';

export class ApiService {
  // Venue operations
  async getVenues(): Promise<Venue[]> {
    const { data, error } = await supabase
      .from('venues')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  async getVenueById(id: string): Promise<Venue | null> {
    const { data, error } = await supabase
      .from('venues')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  // Menu operations
  async getMenuItems(venueId: string): Promise<MenuItem[]> {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .eq('venue_id', venueId)
      .eq('is_available', true)
      .order('category, name');

    if (error) throw error;
    return data || [];
  }

  // User profile operations
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return data;
  }

  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Order operations
  async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    const { data, error } = await supabase.functions.invoke('create-order', {
      body: orderData,
    });

    if (error) throw error;
    return data;
  }

  async getOrdersByStudent(studentId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getAvailableOrders(): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('status', 'created')
      .is('delivery_partner_id', null)
      .order('created_at');

    if (error) throw error;
    return data || [];
  }

  async acceptOrder(orderData: AcceptOrderRequest): Promise<Order> {
    const { data, error } = await supabase.functions.invoke('accept-order', {
      body: orderData,
    });

    if (error) throw error;
    return data;
  }

  async updateOrderStatus(statusData: UpdateOrderStatusRequest): Promise<Order> {
    const { data, error } = await supabase.functions.invoke('update-order-status', {
      body: statusData,
    });

    if (error) throw error;
    return data;
  }

  // Real-time subscriptions
  subscribeToOrderUpdates(orderId: string, callback: (order: Order) => void) {
    return supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => callback(payload.new as Order)
      )
      .subscribe();
  }

  subscribeToAvailableOrders(callback: (orders: Order[]) => void) {
    return supabase
      .channel('available-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        () => {
          // Refetch available orders when any order changes
          this.getAvailableOrders().then(callback);
        }
      )
      .subscribe();
  }
}

export const apiService = new ApiService();