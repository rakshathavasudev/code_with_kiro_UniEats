import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { apiService } from '@/services/api';
import { supabase } from '@/services/supabase';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import { MainStackParamList, Order, OrderStatus } from '@/types';
import { formatPrice } from '@/utils/cart';
import { ORDER_STATUS_LABELS } from '@/constants';

type OrderTrackingScreenProps = NativeStackScreenProps<MainStackParamList, 'OrderTracking'>;

interface OrderStatusStep {
  status: OrderStatus;
  label: string;
  completed: boolean;
  timestamp?: string;
}

const OrderTrackingScreen: React.FC<OrderTrackingScreenProps> = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusHistory, setStatusHistory] = useState<any[]>([]);

  // Define order status steps
  const getStatusSteps = (currentStatus: OrderStatus): OrderStatusStep[] => {
    const allSteps: OrderStatusStep[] = [
      { status: 'created', label: 'Order Placed', completed: false },
      { status: 'accepted', label: 'Order Accepted', completed: false },
      { status: 'picked_up', label: 'Picked Up', completed: false },
      { status: 'out_for_delivery', label: 'Out for Delivery', completed: false },
      { status: 'delivered', label: 'Delivered', completed: false },
    ];

    // Mark steps as completed based on current status
    const statusOrder = ['created', 'accepted', 'picked_up', 'out_for_delivery', 'delivered'];
    const currentIndex = statusOrder.indexOf(currentStatus);

    return allSteps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
    }));
  };

  const fetchOrder = async () => {
    try {
      // Fetch order details
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select(`
          *,
          venues (name, address, phone_number),
          user_profiles!orders_delivery_partner_id_fkey (full_name, phone_number)
        `)
        .eq('id', orderId)
        .single();

      if (orderError) {
        throw orderError;
      }

      setOrder(orderData);

      // Fetch status history
      const { data: historyData, error: historyError } = await supabase
        .from('order_status_history')
        .select(`
          *,
          user_profiles (full_name, role)
        `)
        .eq('order_id', orderId)
        .order('created_at', { ascending: true });

      if (!historyError && historyData) {
        setStatusHistory(historyData);
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      Alert.alert('Error', 'Failed to load order details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrder();
  };

  const handleCancelOrder = async () => {
    if (!order || order.status !== 'created') {
      Alert.alert('Error', 'This order cannot be cancelled');
      return;
    }

    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.updateOrderStatus({
                order_id: orderId,
                status: 'cancelled',
                notes: 'Order cancelled by customer',
              });
              
              // Refresh order data
              fetchOrder();
              
              Alert.alert('Order Cancelled', 'Your order has been cancelled successfully');
            } catch (error) {
              console.error('Error cancelling order:', error);
              Alert.alert('Error', 'Failed to cancel order');
            }
          },
        },
      ]
    );
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const getEstimatedDeliveryTime = () => {
    if (!order?.estimated_delivery_time) return 'Calculating...';
    
    const estimatedTime = new Date(order.estimated_delivery_time);
    const now = new Date();
    
    if (estimatedTime <= now) {
      return 'Any moment now';
    }
    
    const diffMinutes = Math.ceil((estimatedTime.getTime() - now.getTime()) / (1000 * 60));
    
    if (diffMinutes <= 60) {
      return `${diffMinutes} minutes`;
    }
    
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return `${hours}h ${minutes}m`;
  };

  // Set up real-time subscription
  useEffect(() => {
    fetchOrder();

    // Subscribe to order updates
    const subscription = supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          setOrder(payload.new as Order);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [orderId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner text="Loading order details..." />
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Order Not Found</Text>
          <Text style={styles.errorSubtitle}>
            We couldn't find the order you're looking for.
          </Text>
          <Button
            title="Go Back"
            onPress={() => navigation.goBack()}
            style={styles.errorButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  const statusSteps = getStatusSteps(order.status);
  const canCancel = order.status === 'created';
  const isCompleted = order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Order Header */}
          <View style={styles.header}>
            <Text style={styles.orderTitle}>Order #{order.id.slice(0, 8)}</Text>
            <StatusBadge status={order.status} />
          </View>

          {/* Delivery Time */}
          {!isCancelled && !isCompleted && (
            <View style={styles.deliveryTimeContainer}>
              <Text style={styles.deliveryTimeLabel}>Estimated Delivery</Text>
              <Text style={styles.deliveryTime}>{getEstimatedDeliveryTime()}</Text>
            </View>
          )}

          {/* Order Status Timeline */}
          {!isCancelled && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Status</Text>
              <View style={styles.timeline}>
                {statusSteps.map((step, index) => (
                  <View key={step.status} style={styles.timelineItem}>
                    <View style={styles.timelineLeft}>
                      <View
                        style={[
                          styles.timelineIcon,
                          step.completed && styles.timelineIconCompleted,
                        ]}
                      />
                      {index < statusSteps.length - 1 && (
                        <View
                          style={[
                            styles.timelineLine,
                            step.completed && styles.timelineLineCompleted,
                          ]}
                        />
                      )}
                    </View>
                    <View style={styles.timelineContent}>
                      <Text
                        style={[
                          styles.timelineLabel,
                          step.completed && styles.timelineLabelCompleted,
                        ]}
                      >
                        {step.label}
                      </Text>
                      {step.completed && step.timestamp && (
                        <Text style={styles.timelineTimestamp}>
                          {formatTimestamp(step.timestamp)}
                        </Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Restaurant Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Restaurant</Text>
            <View style={styles.restaurantInfo}>
              <Text style={styles.restaurantName}>{order.venues?.name}</Text>
              <Text style={styles.restaurantAddress}>{order.venues?.address}</Text>
              {order.venues?.phone_number && (
                <Text style={styles.restaurantPhone}>{order.venues.phone_number}</Text>
              )}
            </View>
          </View>

          {/* Delivery Partner Information */}
          {order.delivery_partner_id && order.user_profiles && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Delivery Partner</Text>
              <View style={styles.deliveryPartnerInfo}>
                <Text style={styles.deliveryPartnerName}>
                  {order.user_profiles.full_name}
                </Text>
                {order.user_profiles.phone_number && (
                  <Text style={styles.deliveryPartnerPhone}>
                    {order.user_profiles.phone_number}
                  </Text>
                )}
              </View>
            </View>
          )}

          {/* Order Items */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Items</Text>
            {order.items.map((item: any, index: number) => (
              <View key={index} style={styles.orderItem}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                  {item.special_instructions && (
                    <Text style={styles.itemInstructions}>
                      Note: {item.special_instructions}
                    </Text>
                  )}
                </View>
                <Text style={styles.itemPrice}>
                  {formatPrice(item.price_cents * item.quantity)}
                </Text>
              </View>
            ))}
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>{formatPrice(order.subtotal_cents)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>{formatPrice(order.delivery_fee_cents)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax</Text>
              <Text style={styles.summaryValue}>{formatPrice(order.tax_cents)}</Text>
            </View>
            {order.tip_cents > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tip</Text>
                <Text style={styles.summaryValue}>{formatPrice(order.tip_cents)}</Text>
              </View>
            )}
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatPrice(order.total_cents)}</Text>
            </View>
          </View>

          {/* Delivery Address */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <Text style={styles.deliveryAddress}>{order.delivery_address}</Text>
            {order.delivery_instructions && (
              <Text style={styles.deliveryInstructions}>
                Instructions: {order.delivery_instructions}
              </Text>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            {canCancel && (
              <Button
                title="Cancel Order"
                variant="outline"
                onPress={handleCancelOrder}
                style={styles.actionButton}
              />
            )}
            
            {isCompleted && (
              <Button
                title="Reorder"
                onPress={() => {
                  // TODO: Implement reorder functionality
                  Alert.alert('Coming Soon', 'Reorder functionality will be available soon');
                }}
                style={styles.actionButton}
              />
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
  errorButton: {
    minWidth: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  orderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  deliveryTimeContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
    alignItems: 'center',
  },
  deliveryTimeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  deliveryTime: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  timeline: {
    paddingLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 16,
  },
  timelineIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
    borderWidth: 2,
    borderColor: '#fff',
  },
  timelineIconCompleted: {
    backgroundColor: '#007AFF',
  },
  timelineLine: {
    width: 2,
    height: 32,
    backgroundColor: '#e0e0e0',
    marginTop: 4,
  },
  timelineLineCompleted: {
    backgroundColor: '#007AFF',
  },
  timelineContent: {
    flex: 1,
  },
  timelineLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  timelineLabelCompleted: {
    color: '#333',
    fontWeight: '600',
  },
  timelineTimestamp: {
    fontSize: 14,
    color: '#999',
    marginTop: 2,
  },
  restaurantInfo: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  restaurantAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  restaurantPhone: {
    fontSize: 14,
    color: '#007AFF',
  },
  deliveryPartnerInfo: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
  },
  deliveryPartnerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  deliveryPartnerPhone: {
    fontSize: 14,
    color: '#007AFF',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemInfo: {
    flex: 1,
    marginRight: 16,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  itemInstructions: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  deliveryAddress: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  deliveryInstructions: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
  },
  actions: {
    gap: 12,
    marginTop: 16,
    marginBottom: 32,
  },
  actionButton: {
    width: '100%',
  },
});

export default OrderTrackingScreen;