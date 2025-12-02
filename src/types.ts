export type Screen = 'welcome' | 'login' | 'register' | 'home' | 'cart' | 'orders' | 'profile' | 'tracking' | 'delivery-dashboard' | 'delivery-details' | 'admin-dashboard';

export interface NavigationProps {
  onNavigate: (screen: Screen) => void;
}

// Analytics types used by logger
export type AnalyticsEventName = string;

export interface AnalyticsEvent {
  name: AnalyticsEventName;
  properties?: Record<string, any>;
  timestamp: string;
  userId?: string;
}
