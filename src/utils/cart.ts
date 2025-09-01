import { CartItem } from '@/types';
import { APP_CONFIG } from '@/constants';

export interface CartCalculations {
  subtotalCents: number;
  deliveryFeeCents: number;
  taxCents: number;
  totalCents: number;
}

/**
 * Calculate cart totals including subtotal, delivery fee, tax, and total
 */
export function calculateCartTotals(items: CartItem[]): CartCalculations {
  const subtotalCents = items.reduce((sum, item) => {
    return sum + (item.priceCents * item.quantity);
  }, 0);

  const deliveryFeeCents = items.length > 0 ? APP_CONFIG.DELIVERY_FEE_CENTS : 0;
  const taxCents = Math.round(subtotalCents * APP_CONFIG.TAX_RATE);
  const totalCents = subtotalCents + deliveryFeeCents + taxCents;

  return {
    subtotalCents,
    deliveryFeeCents,
    taxCents,
    totalCents,
  };
}

/**
 * Format price in cents to dollar string
 */
export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/**
 * Calculate tip amount based on subtotal and percentage
 */
export function calculateTip(subtotalCents: number, tipPercentage: number): number {
  return Math.round(subtotalCents * (tipPercentage / 100));
}

/**
 * Validate cart meets minimum order requirements
 */
export function validateCart(items: CartItem[]): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (items.length === 0) {
    errors.push('Cart is empty');
  }

  if (items.length > APP_CONFIG.MAX_CART_ITEMS) {
    errors.push(`Cart cannot contain more than ${APP_CONFIG.MAX_CART_ITEMS} items`);
  }

  const { subtotalCents } = calculateCartTotals(items);

  if (subtotalCents < APP_CONFIG.MIN_ORDER_CENTS) {
    errors.push(`Minimum order amount is ${formatPrice(APP_CONFIG.MIN_ORDER_CENTS)}`);
  }

  if (subtotalCents > APP_CONFIG.MAX_ORDER_CENTS) {
    errors.push(`Maximum order amount is ${formatPrice(APP_CONFIG.MAX_ORDER_CENTS)}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get total item count in cart
 */
export function getCartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Check if cart contains items from multiple venues
 */
export function hasMultipleVenues(items: CartItem[], venueId: string): boolean {
  return items.some(item => {
    // This would need to be enhanced with actual venue lookup
    // For now, we assume all items in cart are from same venue
    return false;
  });
}