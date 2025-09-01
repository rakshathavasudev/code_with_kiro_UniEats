import { OrderStatus, PaymentStatus, UserRole, DietaryTag } from '@/types';

// =============================================================================
// APP CONFIGURATION
// =============================================================================

export const APP_CONFIG = {
  DELIVERY_FEE_CENTS: 299, // $2.99
  TAX_RATE: 0.08, // 8%
  MIN_ORDER_CENTS: 500, // $5.00 minimum order
  MAX_ORDER_CENTS: 10000, // $100.00 maximum order
  DEFAULT_TIP_PERCENTAGES: [15, 18, 20, 25], // Tip percentage options
  ORDER_TIMEOUT_MINUTES: 30, // Auto-cancel if not accepted
  DELIVERY_RADIUS_KM: 5, // Maximum delivery distance
  MAX_CART_ITEMS: 20, // Maximum items in cart
  SESSION_TIMEOUT_HOURS: 24, // Session expiration
} as const;

// =============================================================================
// STATUS CONSTANTS
// =============================================================================

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.CREATED]: 'Order Placed',
  [OrderStatus.ACCEPTED]: 'Accepted',
  [OrderStatus.PICKED_UP]: 'Picked Up',
  [OrderStatus.OUT_FOR_DELIVERY]: 'Out for Delivery',
  [OrderStatus.DELIVERED]: 'Delivered',
  [OrderStatus.CANCELLED]: 'Cancelled',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.PENDING]: 'Payment Pending',
  [PaymentStatus.APPROVED]: 'Payment Approved',
  [PaymentStatus.FAILED]: 'Payment Failed',
  [PaymentStatus.REFUNDED]: 'Refunded',
};

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.STUDENT]: 'Student',
  [UserRole.DELIVERY_PARTNER]: 'Delivery Partner',
  [UserRole.ADMIN]: 'Administrator',
};

export const DIETARY_TAG_LABELS: Record<DietaryTag, string> = {
  [DietaryTag.VEGETARIAN]: 'Vegetarian',
  [DietaryTag.VEGAN]: 'Vegan',
  [DietaryTag.GLUTEN_FREE]: 'Gluten Free',
  [DietaryTag.DAIRY_FREE]: 'Dairy Free',
  [DietaryTag.NUT_FREE]: 'Nut Free',
  [DietaryTag.HALAL]: 'Halal',
  [DietaryTag.KOSHER]: 'Kosher',
  [DietaryTag.SPICY]: 'Spicy',
  [DietaryTag.ORGANIC]: 'Organic',
};

// Colors
export const COLORS = {
  PRIMARY: '#007AFF',
  SECONDARY: '#5856D6',
  SUCCESS: '#34C759',
  WARNING: '#FF9500',
  ERROR: '#FF3B30',
  BACKGROUND: '#F2F2F7',
  SURFACE: '#FFFFFF',
  TEXT_PRIMARY: '#000000',
  TEXT_SECONDARY: '#8E8E93',
  BORDER: '#C6C6C8',
} as const;

// Spacing
export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 16,
  LG: 24,
  XL: 32,
  XXL: 48,
} as const;

// Typography
export const TYPOGRAPHY = {
  FONT_SIZE: {
    XS: 12,
    SM: 14,
    MD: 16,
    LG: 18,
    XL: 20,
    XXL: 24,
    XXXL: 32,
  },
  FONT_WEIGHT: {
    REGULAR: '400' as const,
    MEDIUM: '500' as const,
    SEMIBOLD: '600' as const,
    BOLD: '700' as const,
  },
} as const;