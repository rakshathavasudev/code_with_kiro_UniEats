export type Screen = 'welcome' | 'login' | 'register' | 'home' | 'cart' | 'orders' | 'profile' | 'tracking' | 'delivery-dashboard' | 'delivery-details' | 'admin-dashboard';

export interface NavigationProps {
  onNavigate: (screen: Screen) => void;
}
