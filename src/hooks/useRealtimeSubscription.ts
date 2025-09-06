import { useEffect, useRef } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase';

interface UseRealtimeSubscriptionOptions {
  table: string;
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
  schema?: string;
  filter?: string;
  onInsert?: (payload: any) => void;
  onUpdate?: (payload: any) => void;
  onDelete?: (payload: any) => void;
  onChange?: (payload: any) => void;
}

export function useRealtimeSubscription({
  table,
  event = '*',
  schema = 'public',
  filter,
  onInsert,
  onUpdate,
  onDelete,
  onChange,
}: UseRealtimeSubscriptionOptions) {
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    // Create unique channel name
    const channelName = `realtime-${table}-${Date.now()}`;
    
    // Create channel
    const channel = supabase.channel(channelName);

    // Set up postgres changes listener
    channel.on(
      'postgres_changes',
      {
        event,
        schema,
        table,
        ...(filter && { filter }),
      },
      (payload) => {
        // Call appropriate callback based on event type
        switch (payload.eventType) {
          case 'INSERT':
            onInsert?.(payload);
            onChange?.(payload);
            break;
          case 'UPDATE':
            onUpdate?.(payload);
            onChange?.(payload);
            break;
          case 'DELETE':
            onDelete?.(payload);
            onChange?.(payload);
            break;
        }
      }
    );

    // Subscribe to channel
    channel.subscribe((status) => {
      console.log(`Realtime subscription status for ${table}:`, status);
    });

    channelRef.current = channel;

    // Cleanup function
    return () => {
      if (channelRef.current) {
        channelRef.current.unsubscribe();
        channelRef.current = null;
      }
    };
  }, [table, event, schema, filter, onInsert, onUpdate, onDelete, onChange]);

  // Return unsubscribe function
  const unsubscribe = () => {
    if (channelRef.current) {
      channelRef.current.unsubscribe();
      channelRef.current = null;
    }
  };

  return { unsubscribe };
}

// Specialized hook for order updates
export function useOrderUpdates(orderId: string, onUpdate: (order: any) => void) {
  return useRealtimeSubscription({
    table: 'orders',
    event: 'UPDATE',
    filter: `id=eq.${orderId}`,
    onUpdate: (payload) => {
      onUpdate(payload.new);
    },
  });
}

// Specialized hook for order status history
export function useOrderStatusHistory(orderId: string, onNewStatus: (status: any) => void) {
  return useRealtimeSubscription({
    table: 'order_status_history',
    event: 'INSERT',
    filter: `order_id=eq.${orderId}`,
    onInsert: (payload) => {
      onNewStatus(payload.new);
    },
  });
}

// Hook for delivery partners to listen for new available orders
export function useAvailableOrders(onNewOrder: (order: any) => void, onOrderTaken: (orderId: string) => void) {
  return useRealtimeSubscription({
    table: 'orders',
    event: '*',
    onChange: (payload) => {
      const order = payload.new || payload.old;
      
      if (payload.eventType === 'INSERT' && order.status === 'created') {
        // New order available
        onNewOrder(order);
      } else if (payload.eventType === 'UPDATE' && payload.old?.delivery_partner_id === null && payload.new?.delivery_partner_id !== null) {
        // Order was just taken by someone
        onOrderTaken(order.id);
      }
    },
  });
}

// Hook for students to track all their orders
export function useStudentOrders(studentId: string, onOrderUpdate: (order: any) => void) {
  return useRealtimeSubscription({
    table: 'orders',
    event: 'UPDATE',
    filter: `student_id=eq.${studentId}`,
    onUpdate: (payload) => {
      onOrderUpdate(payload.new);
    },
  });
}

// Hook for delivery partners to track their active orders
export function useDeliveryPartnerOrders(deliveryPartnerId: string, onOrderUpdate: (order: any) => void) {
  return useRealtimeSubscription({
    table: 'orders',
    event: 'UPDATE',
    filter: `delivery_partner_id=eq.${deliveryPartnerId}`,
    onUpdate: (payload) => {
      onOrderUpdate(payload.new);
    },
  });
}