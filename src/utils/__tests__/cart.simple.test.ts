// Simple test without React Native dependencies
import {
  calculateCartTotals,
  formatPrice,
  calculateTip,
  validateCart,
  getCartItemCount,
} from '../cart';

// Mock the constants to avoid React Native dependencies
jest.mock('@/constants', () => ({
  APP_CONFIG: {
    DELIVERY_FEE_CENTS: 299,
    TAX_RATE: 0.08,
    MIN_ORDER_CENTS: 500,
    MAX_ORDER_CENTS: 10000,
    MAX_CART_ITEMS: 20,
  },
}));

describe('Cart Utilities (Simple)', () => {
  const mockCartItems = [
    {
      menuItemId: 'item-1',
      name: 'Burger',
      priceCents: 1299,
      quantity: 2,
    },
    {
      menuItemId: 'item-2',
      name: 'Fries',
      priceCents: 599,
      quantity: 1,
    },
  ];

  describe('calculateCartTotals', () => {
    it('calculates totals correctly for items', () => {
      const result = calculateCartTotals(mockCartItems);

      // Subtotal: (1299 * 2) + (599 * 1) = 2598 + 599 = 3197 cents
      expect(result.subtotalCents).toBe(3197);
      
      // Delivery fee: 299 cents
      expect(result.deliveryFeeCents).toBe(299);
      
      // Tax: 3197 * 0.08 = 255.76, rounded to 256 cents
      expect(result.taxCents).toBe(256);
      
      // Total: 3197 + 299 + 256 = 3752 cents
      expect(result.totalCents).toBe(3752);
    });

    it('returns zero delivery fee for empty cart', () => {
      const result = calculateCartTotals([]);

      expect(result.subtotalCents).toBe(0);
      expect(result.deliveryFeeCents).toBe(0);
      expect(result.taxCents).toBe(0);
      expect(result.totalCents).toBe(0);
    });
  });

  describe('formatPrice', () => {
    it('formats cents to dollar string correctly', () => {
      expect(formatPrice(1299)).toBe('$12.99');
      expect(formatPrice(599)).toBe('$5.99');
      expect(formatPrice(0)).toBe('$0.00');
      expect(formatPrice(1)).toBe('$0.01');
      expect(formatPrice(100)).toBe('$1.00');
    });
  });

  describe('calculateTip', () => {
    it('calculates tip percentage correctly', () => {
      expect(calculateTip(1000, 15)).toBe(150); // 15% of $10.00
      expect(calculateTip(2000, 20)).toBe(400); // 20% of $20.00
      expect(calculateTip(1500, 18)).toBe(270); // 18% of $15.00
    });

    it('handles zero tip percentage', () => {
      expect(calculateTip(1000, 0)).toBe(0);
    });
  });

  describe('validateCart', () => {
    it('validates valid cart', () => {
      const result = validateCart(mockCartItems);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('rejects empty cart', () => {
      const result = validateCart([]);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Cart is empty');
    });

    it('rejects cart below minimum order', () => {
      const smallOrder = [
        {
          menuItemId: 'item-1',
          name: 'Small Item',
          priceCents: 200, // $2.00, below $5.00 minimum
          quantity: 1,
        },
      ];

      const result = validateCart(smallOrder);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Minimum order amount is $5.00');
    });
  });

  describe('getCartItemCount', () => {
    it('counts total items correctly', () => {
      expect(getCartItemCount(mockCartItems)).toBe(3); // 2 + 1
    });

    it('returns zero for empty cart', () => {
      expect(getCartItemCount([])).toBe(0);
    });
  });
});