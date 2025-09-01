// =============================================================================
// ENUM TYPES
// =============================================================================

export enum UserRole {
  STUDENT = 'student',
  DELIVERY_PARTNER = 'delivery_partner',
  ADMIN = 'admin',
}

export enum OrderStatus {
  CREATED = 'created',
  ACCEPTED = 'accepted',
  PICKED_UP = 'picked_up',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export enum PaymentStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

// =============================================================================
// USER PROFILE TYPES
// =============================================================================

export interface UserProfile {
  id: string;
  user_id: string;
  role: UserRole;
  full_name: string;
  phone_number?: string;
  default_address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DeliveryPartnerProfile extends UserProfile {
  role: UserRole.DELIVERY_PARTNER;
  vehicle_type?: string;
  vehicle_license?: string;
  earnings_total_cents: number;
  rating_average?: number;
  rating_count: number;
}

export interface StudentProfile extends UserProfile {
  role: UserRole.STUDENT;
  student_id?: string;
  graduation_year?: number;
}

// =============================================================================
// VENUE AND MENU TYPES
// =============================================================================

export interface OperatingHours {
  open: string; // Format: "HH:MM"
  close: string; // Format: "HH:MM"
}

export interface Venue {
  id: string;
  name: string;
  description?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  phone_number?: string;
  operating_hours: Record<string, OperatingHours>; // Key: day of week (monday, tuesday, etc.)
  is_active: boolean;
  image_path?: string;
  cuisine_type?: string;
  average_prep_time_minutes?: number;
  rating_average?: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  venue_id: string;
  name: string;
  description?: string;
  price_cents: number;
  category: string;
  is_available: boolean;
  image_path?: string;
  dietary_tags: DietaryTag[];
  allergen_info?: string[];
  prep_time_minutes?: number;
  calories?: number;
  created_at: string;
  updated_at: string;
}

export enum DietaryTag {
  VEGETARIAN = 'vegetarian',
  VEGAN = 'vegan',
  GLUTEN_FREE = 'gluten_free',
  DAIRY_FREE = 'dairy_free',
  NUT_FREE = 'nut_free',
  HALAL = 'halal',
  KOSHER = 'kosher',
  SPICY = 'spicy',
  ORGANIC = 'organic',
}

// =============================================================================
// CART TYPES
// =============================================================================

export interface CartItem {
  menuItemId: string;
  name: string;
  priceCents: number;
  quantity: number;
  specialInstructions?: string;
  selectedOptions?: MenuItemOption[];
}

export interface MenuItemOption {
  id: string;
  name: string;
  price_cents: number;
  category: string; // e.g., "size", "extras", "modifications"
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotalCents: number;
  deliveryFeeCents: number;
  taxCents: number;
  totalCents: number;
  venueId: string | null;
}

// =============================================================================
// ORDER MANAGEMENT TYPES
// =============================================================================

export interface OrderItem {
  menu_item_id: string;
  quantity: number;
  price_cents: number;
  name: string;
  special_instructions?: string;
  selected_options?: MenuItemOption[];
}

export interface Order {
  id: string;
  student_id: string;
  venue_id: string;
  delivery_partner_id?: string;
  items: OrderItem[];
  subtotal_cents: number;
  delivery_fee_cents: number;
  tax_cents: number;
  tip_cents?: number;
  total_cents: number;
  status: OrderStatus;
  delivery_address: string;
  delivery_instructions?: string;
  payment_status: PaymentStatus;
  estimated_delivery_time?: string;
  actual_delivery_time?: string;
  pickup_time?: string;
  created_at: string;
  updated_at: string;
  delivered_at?: string;
  cancelled_at?: string;
  cancellation_reason?: string;
}

export interface OrderWithDetails extends Order {
  venue: Venue;
  student: StudentProfile;
  delivery_partner?: DeliveryPartnerProfile;
  items_with_details: (OrderItem & { menu_item: MenuItem })[];
}

export interface OrderStatusUpdate {
  order_id: string;
  status: OrderStatus;
  timestamp: string;
  location?: Location;
  notes?: string;
}

// =============================================================================
// LOCATION AND DELIVERY TYPES
// =============================================================================

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  timestamp?: string;
}

export interface DeliveryRoute {
  pickup_location: Location;
  delivery_location: Location;
  estimated_distance_km?: number;
  estimated_duration_minutes?: number;
}

// =============================================================================
// API REQUEST/RESPONSE TYPES
// =============================================================================

export interface CreateOrderRequest {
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

export interface CreateOrderResponse {
  order: Order;
  estimated_delivery_time: string;
  payment_required: boolean;
}

export interface AcceptOrderRequest {
  order_id: string;
  estimated_pickup_time?: string;
}

export interface AcceptOrderResponse {
  order: Order;
  delivery_route: DeliveryRoute;
  success: boolean;
}

export interface UpdateOrderStatusRequest {
  order_id: string;
  status: OrderStatus;
  location?: Location;
  notes?: string;
}

export interface UpdateOrderStatusResponse {
  order: Order;
  success: boolean;
  next_status_options?: OrderStatus[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: UserProfile;
  session: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
  };
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
  phone_number?: string;
  additional_info?: Record<string, any>;
}

export interface RegisterResponse {
  user: UserProfile;
  requires_verification: boolean;
}

// =============================================================================
// FORM VALIDATION TYPES
// =============================================================================

export interface FormField<T = string> {
  value: T;
  error?: string;
  touched: boolean;
  required?: boolean;
}

export interface LoginFormData {
  email: FormField;
  password: FormField;
}

export interface RegisterFormData {
  email: FormField;
  password: FormField;
  confirmPassword: FormField;
  fullName: FormField;
  phoneNumber: FormField;
  role: FormField<UserRole>;
}

export interface OrderFormData {
  deliveryAddress: FormField;
  deliveryInstructions: FormField;
  tipAmount: FormField<number>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type ApiResponse<T> = {
  data: T;
  success: true;
} | {
  error: string;
  success: false;
  code?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
};

export type SortOrder = 'asc' | 'desc';
export type SortField<T> = keyof T;

export interface SortConfig<T> {
  field: SortField<T>;
  order: SortOrder;
}

export interface FilterConfig {
  [key: string]: any;
}

// =============================================================================
// COMPONENT PROP TYPES
// =============================================================================

export interface BaseComponentProps {
  testID?: string;
  style?: any;
  children?: React.ReactNode;
}

export interface ButtonProps extends BaseComponentProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
}

export interface InputProps extends BaseComponentProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
  numberOfLines?: number;
}

export interface CardProps extends BaseComponentProps {
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  onPress?: () => void;
  actions?: React.ReactNode;
}

export interface VenueCardProps extends BaseComponentProps {
  venue: Venue;
  onPress: (venue: Venue) => void;
  showDistance?: boolean;
  distance?: number;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  actions?: React.ReactNode;
}

export interface MenuItemCardProps extends CardProps {
  menuItem: MenuItem;
  onAddToCart: (menuItem: MenuItem, quantity: number) => void;
  quantity?: number;
}

export interface OrderCardProps extends BaseComponentProps {
  order: Order;
  onPress: (order: Order) => void;
  showStatus?: boolean;
  showActions?: boolean;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  actions?: React.ReactNode;
}

// =============================================================================
// NAVIGATION TYPES
// =============================================================================

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Cart: undefined;
  Orders: undefined;
  Profile: undefined;
  Delivery: undefined;
};

export type MainStackParamList = {
  MainTabs: undefined;
  VenueDetails: { venueId: string };
  MenuItemDetails: { menuItemId: string };
  Checkout: undefined;
  OrderTracking: { orderId: string };
  DeliveryDetails: { orderId: string };
  Profile: undefined;
  Settings: undefined;
};

// Legacy Navigation Types (for compatibility with existing screens)
export type Screen = 'welcome' | 'login' | 'register' | 'home' | 'cart' | 'orders' | 'profile' | 'tracking' | 'delivery-dashboard' | 'delivery-details' | 'admin-dashboard';

export interface NavigationProps {
  onNavigate: (screen: Screen) => void;
}

// =============================================================================
// NOTIFICATION TYPES
// =============================================================================

export interface PushNotificationData {
  orderId?: string;
  type: 'order_status' | 'delivery_update' | 'promotion' | 'general';
  title: string;
  body: string;
  data?: Record<string, any>;
}

export interface NotificationPreferences {
  orderUpdates: boolean;
  promotions: boolean;
  deliveryUpdates: boolean;
  general: boolean;
}

// =============================================================================
// ERROR TYPES
// =============================================================================

export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

export enum ErrorCode {
  NETWORK_ERROR = 'NETWORK_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  SERVER_ERROR = 'SERVER_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

// =============================================================================
// ANALYTICS TYPES
// =============================================================================

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp: string;
  userId?: string;
}

export enum AnalyticsEventName {
  ORDER_CREATED = 'order_created',
  ORDER_COMPLETED = 'order_completed',
  VENUE_VIEWED = 'venue_viewed',
  MENU_ITEM_ADDED_TO_CART = 'menu_item_added_to_cart',
  CART_CHECKOUT_STARTED = 'cart_checkout_started',
  USER_REGISTERED = 'user_registered',
  USER_LOGGED_IN = 'user_logged_in',
}