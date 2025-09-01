import {
  calculateCartTotals,
  formatPrice,
  calculateTip,
  validateCart,
  getCartItemCount,
  hasMultipleVenues,
} from '../cart';
import { CartItem } from '@/types';
import { APP_CONFIG } from '@/constants';

describe('Cart Utilities', () => {
  const mockCartItems: CartItem[] = [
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
      
      // Delivery fee: 299 cents (from APP_CONFIG)
      expect(result.deliveryFeeCents).toBe(APP_CONFIG.DELIVERY_FEE_CENTS);
      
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

    it('handles single item correctly', () => {
      const singleItem: CartItem[] = [
        {
          menuItemId: 'item-1',
          name: 'Burger',
          priceCents: 1000,
          quantity: 1,
        },
      ];

      const result = calculateCartTotals(singleItem);

      expect(result.subtotalCents).toBe(1000);
      expect(result.deliveryFeeCents).toBe(APP_CONFIG.DELIVERY_FEE_CENTS);
      expect(result.taxCents).toBe(80); // 1000 * 0.08
      expect(result.totalCents).toBe(1000 + APP_CONFIG.DELIVERY_FEE_CENTS + 80);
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

    it('handles large amounts', () => {
      expect(formatPrice(123456)).toBe('$1234.56');
    });
  });

  describe('calculateTip', () => {
    it('calculates tip percentage correctly', () => {
      expect(calculateTip(1000, 15)).toBe(150); // 15% of $10.00
      expect(calculateTip(2000, 20)).toBe(400); // 20% of $20.00
      expect(calculateTip(1500, 18)).toBe(270); // 18% of $15.00
    });

    it('rounds tip to nearest cent', () => {
      expect(calculateTip(1001, 15)).toBe(150); // 15.015 rounded to 150
      expect(calculateTip(1003, 15)).toBe(150); // 15.045 rounded to 150
      expect(calculateTip(1007, 15)).toBe(151); // 15.105 rounded to 151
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
      const smallOrder: CartItem[] = [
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

    it('rejects cart above maximum order', () => {
      const largeOrder: CartItem[] = [
        {
          menuItemId: 'item-1',
          name: 'Expensive Item',
          priceCents: 15000, // $150.00, above $100.00 maximum
          quantity: 1,
        },
      ];

      const result = validateCart(largeOrder);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Maximum order amount is $100.00');
    });

    it('rejects cart with too many items', () => {
      const tooManyItems: CartItem[] = Array.from({ length: 25 }, (_, i) => ({
        menuItemId: `item-${i}`,
        name: `Item ${i}`,
        priceCents: 500,
        quantity: 1,
      }));

      const result = validateCart(tooManyItems);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Cart cannot contain more than 20 items');
    });

    it('returns multiple errors when applicable', () => {
      const invalidCart: CartItem[] = Array.from({ length: 25 }, (_, i) => ({
        menuItemId: `item-${i}`,
        name: `Item ${i}`,
        priceCents: 1, // Very low price
        quantity: 1,
      }));

      const result = validateCart(invalidCart);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
      expect(result.errors).toContain('Cart cannot contain more than 20 items');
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

    it('handles single item with multiple quantity', () => {
      const singleItem: CartItem[] = [
        {
          menuItemId: 'item-1',
          name: 'Burger',
          priceCents: 1299,
          quantity: 5,
        },
      ];

      expect(getCartItemCount(singleItem)).toBe(5);
    });
  });

  describe('hasMultipleVenues', () => {
    it('returns false for current implementation', () => {
      // This is a placeholder implementation
      expect(hasMultipleVenues(mockCartItems, 'venue-1')).toBe(false);
    });

    it('handles empty cart', () => {
      expect(hasMultipleVenues([], 'venue-1')).toBe(false);
    });
  });
});