import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '@/providers/AuthProvider';
import { apiService } from '@/services/api';
import { supabase } from '@/services/supabase';
import { useAvailableOrders, useDeliveryPartnerOrders } from '@/hooks/useRealtimeSubscription';
import StatusBadge from '@/components/StatusBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import Button from '@/components/Button';
import { MainTabParamList, Order } from '@/types';
import { formatPrice } from '@/utils/cart';

type DeliveryDashboardScreenProps = NativeStackScreenProps<MainTabParamList, 'Delivery'>;

interface OrderWithDetails extends Order {
  venues?: {
    name: string;
    address: string;
    phone_number?: string;
  };
  user_profiles?: {
    full_name: string;
    phone_number?: string;
  };
}

const DeliveryDashboardScreen: React.FC<DeliveryDashboardScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState<OrderWithDetails[]>([]);
  const [activeOrders, setActiveOrders] = useState<OrderWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'available' | 'active'>('available');
  const [earnings, setEarnings] = useState({ today: 0, total: 0 });

  // Set up real-time subscriptions
  useAvailableOrders(
    (newOrder) => {
      // Add new available order
      setAvailableOrders(prev => [newOrder, ...prev]);
    },
    (orderId) => {
      // Remove order that was taken by someone else
      setAvailableOrders(prev => prev.filter(order => order.id !== orderId));
    }
  );

  useDeliveryPartnerOrders(user?.id || '', (updatedOrder) => {
    // Update active order
    setActiveOrders(prev => 
      prev.map(order => 
        order.id === updatedOrder.id ? { ...order, ...updatedOrder } : order
      )
    );
  });

  const fetchAvailableOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          venues (
            name,
            address,
            phone_number
          ),
          user_profiles!orders_student_id_fkey (
            full_name,
            phone_number
          )
        `)
        .eq('status', 'created')
        .is('delivery_partner_id', null)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setAvailableOrders(data || []);
    } catch (error) {
      console.error('Error fetching available orders:', error);
    }
  };

  const fetchActiveOrders = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          venues (
            name,
            address,
            phone_number
          ),
          user_profiles!orders_student_id_fkey (
            full_name,
            phone_number
          )
        `)
        .eq('delivery_partner_id', user.id)
        .in('status', ['accepted', 'picked_up', 'out_for_delivery'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setActiveOrders(data || []);
    } catch (error) {
      console.error('Error fetching active orders:', error);
    }
  };

  const fetchEarnings = async () => {
    if (!user?.id) return;

    try {
      // Get total earnings
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('earnings_total_cents')
        .eq('id', user.id)
        .single();

      // Get today's earnings (simplified - would need more complex query for actual today's earnings)
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const { data: todayOrders } = await supabase
        .from('orders')
        .select('total_cents')
        .eq('delivery_partner_id', user.id)
        .eq('status', 'delivered')
        .gte('delivered_at', todayStart.toISOString());

      const todayEarnings = todayOrders?.reduce((sum, order) => 
        sum + Math.round(order.total_cents * 0.15), 0) || 0; // 15% commission

      setEarnings({
        today: todayEarnings,
        total: profile?.earnings_total_cents || 0,
      });
    } catch (error) {
      console.error('Error fetching earnings:', error);
    }
  };

  const fetchData = async () => {
    await Promise.all([
      fetchAvailableOrders(),
      fetchActiveOrders(),
      fetchEarnings(),
    ]);
    setLoading(false);
    setRefreshing(false);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleAcceptOrder = async (order: OrderWithDetails) => {
    try {
      Alert.alert(
        'Accept Order',
        `Accept order from ${order.venues?.name}?\n\nEarnings: ${formatPrice(Math.round(order.total_cents * 0.15))}`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Accept',
            onPress: async () => {
              try {
                await apiService.acceptOrder({
                  order_id: order.id,
                  delivery_partner_id: user?.id || '',
                });

                // Remove from available orders and add to active orders
                setAvailableOrders(prev => prev.filter(o => o.id !== order.id));
                setActiveOrders(prev => [order, ...prev]);
                setTab('active');

                Alert.alert('Success', 'Order accepted successfully!');
              } catch (error) {
                console.error('Error accepting order:', error);
                Alert.alert('Error', 'Failed to accept order. It may have been taken by another driver.');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error in handleAcceptOrder:', error);
    }
  };

  const handleOrderPress = (order: OrderWithDetails) => {
    navigation.navigate('DeliveryDetails', { orderId: order.id });
  };

  const calculateDistance = (order: OrderWithDetails) => {
    // This would calculate actual distance using coordinates
    // For now, return a placeholder
    return '2.3 km';
  };

  const calculateEarnings = (order: OrderWithDetails) => {
    return Math.round(order.total_cents * 0.15); // 15% commission
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [user?.id])
  );

  const renderAvailableOrder = ({ item: order }: { item: OrderWithDetails }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.restaurantName}>{order.venues?.name}</Text>
          <Text style={styles.customerName}>
            Customer: {order.user_profiles?.full_name}
          </Text>
          <Text style={styles.orderDetails}>
            {order.items.length} items • {formatPrice(order.total_cents)}
          </Text>
        </View>
        <View style={styles.orderMeta}>
          <Text style={styles.earnings}>
            Earn {formatPrice(calculateEarnings(order))}
          </Text>
          <Text style={styles.distance}>
            {calculateDistance(order)}
          </Text>
        </View>
      </View>

      <View style={styles.addresses}>
        <View style={styles.addressRow}>
          <Text style={styles.addressLabel}>Pickup:</Text>
          <Text style={styles.addressText}>{order.venues?.address}</Text>
        </View>
        <View style={styles.addressRow}>
          <Text style={styles.addressLabel}>Delivery:</Text>
          <Text style={styles.addressText}>{order.delivery_address}</Text>
        </View>
      </View>

      <View style={styles.orderActions}>
        <Button
          title="View Details"
          variant="outline"
          size="small"
          onPress={() => handleOrderPress(order)}
          style={styles.actionButton}
        />
        <Button
          title="Accept Order"
          size="small"
          onPress={() => handleAcceptOrder(order)}
          style={styles.actionButton}
        />
      </View>
    </View>
  );

  const renderActiveOrder = ({ item: order }: { item: OrderWithDetails }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => handleOrderPress(order)}
      activeOpacity={0.7}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.restaurantName}>{order.venues?.name}</Text>
          <Text style={styles.customerName}>
            Customer: {order.user_profiles?.full_name}
          </Text>
          <Text style={styles.orderDetails}>
            Order #{order.id.slice(0, 8)}
          </Text>
        </View>
        <StatusBadge status={order.status} size="small" />
      </View>

      <View style={styles.addresses}>
        <View style={styles.addressRow}>
          <Text style={styles.addressLabel}>Pickup:</Text>
          <Text style={styles.addressText}>{order.venues?.address}</Text>
        </View>
        <View style={styles.addressRow}>
          <Text style={styles.addressLabel}>Delivery:</Text>
          <Text style={styles.addressText}>{order.delivery_address}</Text>
        </View>
      </View>

      <Button
        title="View Details"
        variant="outline"
        size="small"
        onPress={() => handleOrderPress(order)}
        style={styles.fullWidthButton}
      />
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>
        {tab === 'available' ? 'No Available Orders' : 'No Active Orders'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {tab === 'available' 
          ? 'New orders will appear here when customers place them'
          : 'Accept an order to start delivering'
        }
      </Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner text="Loading dashboard..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Earnings */}
      <View style={styles.header}>
        <Text style={styles.title}>Delivery Dashboard</Text>
        <View style={styles.earningsContainer}>
          <View style={styles.earningsItem}>
            <Text style={styles.earningsLabel}>Today</Text>
            <Text style={styles.earningsValue}>{formatPrice(earnings.today)}</Text>
          </View>
          <View style={styles.earningsItem}>
            <Text style={styles.earningsLabel}>Total</Text>
            <Text style={styles.earningsValue}>{formatPrice(earnings.total)}</Text>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, tab === 'available' && styles.tabActive]}
          onPress={() => setTab('available')}
        >
          <Text style={[styles.tabText, tab === 'available' && styles.tabTextActive]}>
            Available ({availableOrders.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'active' && styles.tabActive]}
          onPress={() => setTab('active')}
        >
          <Text style={[styles.tabText, tab === 'active' && styles.tabTextActive]}>
            Active ({activeOrders.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Orders List */}
      <FlatList
        data={tab === 'available' ? availableOrders : activeOrders}
        renderItem={tab === 'available' ? renderAvailableOrder : renderActiveOrder}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContainer,
          (tab === 'available' ? availableOrders : activeOrders).length === 0 && styles.emptyListContainer
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  earningsContainer: {
    flexDirection: 'row',
    gap: 24,
  },
  earningsItem: {
    alignItems: 'center',
  },
  earningsLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  earningsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  listContainer: {
    padding: 16,
  },
  emptyListContainer: {
    flex: 1,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  orderDetails: {
    fontSize: 14,
    color: '#666',
  },
  orderMeta: {
    alignItems: 'flex-end',
  },
  earnings: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginBottom: 4,
  },
  distance: {
    fontSize: 14,
    color: '#666',
  },
  addresses: {
    marginBottom: 16,
  },
  addressRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  addressLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    width: 60,
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  orderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  fullWidthButton: {
    width: '100%',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

export default DeliveryDashboardScreen;