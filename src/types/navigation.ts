// Navigation-specific types for React Navigation

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// =============================================================================
// NAVIGATION PARAMETER LISTS
// =============================================================================

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: { role?: 'student' | 'delivery_partner' };
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Cart: undefined;
  Orders: undefined;
  Profile: undefined;
  Delivery: undefined; // Only visible for delivery partners
};

export type MainStackParamList = {
  MainTabs: undefined;
  VenueDetails: { venueId: string; venueName?: string };
  MenuItemDetails: { 
    menuItemId: string; 
    venueId: string;
    menuItemName?: string;
  };
  Checkout: undefined;
  OrderTracking: { 
    orderId: string;
    orderStatus?: string;
  };
  DeliveryDetails: { 
    orderId: string;
    deliveryPartnerId?: string;
  };
  ProfileEdit: undefined;
  Settings: undefined;
  NotificationSettings: undefined;
  PaymentMethods: undefined;
  OrderHistory: undefined;
  DeliveryHistory: undefined;
  EarningsHistory: undefined;
  Help: undefined;
  About: undefined;
};

// =============================================================================
// SCREEN PROPS TYPES
// =============================================================================

// Root Stack Screen Props
export type RootStackScreenProps<Screen extends keyof RootStackParamList> = 
  NativeStackScreenProps<RootStackParamList, Screen>;

// Auth Stack Screen Props
export type AuthStackScreenProps<Screen extends keyof AuthStackParamList> = 
  NativeStackScreenProps<AuthStackParamList, Screen>;

// Main Tab Screen Props
export type MainTabScreenProps<Screen extends keyof MainTabParamList> = 
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, Screen>,
    NativeStackScreenProps<RootStackParamList>
  >;

// Main Stack Screen Props
export type MainStackScreenProps<Screen extends keyof MainStackParamList> = 
  NativeStackScreenProps<MainStackParamList, Screen>;

// Combined Screen Props for nested navigators
export type HomeScreenProps = MainTabScreenProps<'Home'>;
export type CartScreenProps = MainTabScreenProps<'Cart'>;
export type OrdersScreenProps = MainTabScreenProps<'Orders'>;
export type ProfileScreenProps = MainTabScreenProps<'Profile'>;
export type DeliveryScreenProps = MainTabScreenProps<'Delivery'>;

export type VenueDetailsScreenProps = MainStackScreenProps<'VenueDetails'>;
export type MenuItemDetailsScreenProps = MainStackScreenProps<'MenuItemDetails'>;
export type CheckoutScreenProps = MainStackScreenProps<'Checkout'>;
export type OrderTrackingScreenProps = MainStackScreenProps<'OrderTracking'>;
export type DeliveryDetailsScreenProps = MainStackScreenProps<'DeliveryDetails'>;

// =============================================================================
// NAVIGATION HELPER TYPES
// =============================================================================

export interface NavigationState {
  index: number;
  routes: Array<{
    key: string;
    name: string;
    params?: Record<string, any>;
  }>;
}

export interface DeepLinkConfig {
  screens: {
    Auth: {
      screens: {
        Welcome: 'welcome';
        Login: 'login';
        Register: 'register';
        ForgotPassword: 'forgot-password';
      };
    };
    Main: {
      screens: {
        MainTabs: {
          screens: {
            Home: 'home';
            Cart: 'cart';
            Orders: 'orders';
            Profile: 'profile';
            Delivery: 'delivery';
          };
        };
        VenueDetails: 'venue/:venueId';
        MenuItemDetails: 'menu-item/:menuItemId';
        Checkout: 'checkout';
        OrderTracking: 'order/:orderId';
        DeliveryDetails: 'delivery/:orderId';
        ProfileEdit: 'profile/edit';
        Settings: 'settings';
        NotificationSettings: 'settings/notifications';
        PaymentMethods: 'settings/payment';
        OrderHistory: 'orders/history';
        DeliveryHistory: 'delivery/history';
        EarningsHistory: 'delivery/earnings';
        Help: 'help';
        About: 'about';
      };
    };
  };
}

// =============================================================================
// NAVIGATION CONTEXT TYPES
// =============================================================================

export interface NavigationContextType {
  currentRoute: string;
  previousRoute?: string;
  canGoBack: boolean;
  navigationHistory: string[];
}

// =============================================================================
// TAB BAR TYPES
// =============================================================================

export interface TabBarIconProps {
  focused: boolean;
  color: string;
  size: number;
}

export interface CustomTabBarProps {
  state: NavigationState;
  descriptors: Record<string, any>;
  navigation: any;
  userRole?: 'student' | 'delivery_partner' | 'admin';
}

// =============================================================================
// HEADER TYPES
// =============================================================================

export interface HeaderProps {
  title?: string;
  showBackButton?: boolean;
  showCartIcon?: boolean;
  showNotificationIcon?: boolean;
  rightActions?: React.ReactNode;
  onBackPress?: () => void;
  backgroundColor?: string;
  textColor?: string;
}

export interface HeaderButtonProps {
  icon: string;
  onPress: () => void;
  badge?: number;
  testID?: string;
}