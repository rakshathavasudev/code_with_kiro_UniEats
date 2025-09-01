import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/providers/AuthProvider';

// Import screens
import HomeScreen from '@/screens/HomeScreen';
import CartScreen from '@/screens/CartScreen';
import OrderTrackingScreen from '@/screens/OrderTrackingScreen';
import DeliveryDashboard from '@/screens/DeliveryDashboard';
import DeliveryDetailsScreen from '@/screens/DeliveryDetailsScreen';

export type MainTabParamList = {
  Home: undefined;
  Cart: undefined;
  Orders: undefined;
  Profile: undefined;
  Delivery: undefined;
};

export type MainStackParamList = {
  MainTabs: undefined;
  DeliveryDetails: { orderId: string };
  OrderTracking: { orderId: string };
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<MainStackParamList>();

function MainTabs(): JSX.Element {
  const { userProfile } = useAuth();
  const isDeliveryPartner = userProfile?.role === 'delivery_partner';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Cart') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'Orders') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Delivery') {
            iconName = focused ? 'bicycle' : 'bicycle-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      {isDeliveryPartner ? (
        <>
          <Tab.Screen 
            name="Delivery" 
            component={DeliveryDashboard}
            options={{ title: 'Dashboard' }}
          />
          <Tab.Screen 
            name="Orders" 
            component={OrderTrackingScreen}
            options={{ title: 'My Orders' }}
          />
          <Tab.Screen 
            name="Profile" 
            component={HomeScreen} // Placeholder for now
            options={{ title: 'Profile' }}
          />
        </>
      ) : (
        <>
          <Tab.Screen 
            name="Home" 
            component={HomeScreen}
            options={{ title: 'Browse' }}
          />
          <Tab.Screen 
            name="Cart" 
            component={CartScreen}
            options={{ title: 'Cart' }}
          />
          <Tab.Screen 
            name="Orders" 
            component={OrderTrackingScreen}
            options={{ title: 'Orders' }}
          />
          <Tab.Screen 
            name="Profile" 
            component={HomeScreen} // Placeholder for now
            options={{ title: 'Profile' }}
          />
        </>
      )}
    </Tab.Navigator>
  );
}

export default function MainNavigator(): JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen 
        name="DeliveryDetails" 
        component={DeliveryDetailsScreen}
        options={{ headerShown: true, title: 'Delivery Details' }}
      />
      <Stack.Screen 
        name="OrderTracking" 
        component={OrderTrackingScreen}
        options={{ headerShown: true, title: 'Order Tracking' }}
      />
    </Stack.Navigator>
  );
}