import {
  APP_CONFIG,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  USER_ROLE_LABELS,
  DIETARY_TAG_LABELS,
  COLORS,
  SPACING,
  TYPOGRAPHY,
} from '../index';
import { OrderStatus, PaymentStatus, UserRole, DietaryTag } from '@/types';

describe('Constants', () => {
  describe('APP_CONFIG', () => {
    it('has correct delivery fee', () => {
      expect(APP_CONFIG.DELIVERY_FEE_CENTS).toBe(299);
    });

    it('has correct tax rate', () => {
      expect(APP_CONFIG.TAX_RATE).toBe(0.08);
    });

    it('has correct minimum order amount', () => {
      expect(APP_CONFIG.MIN_ORDER_CENTS).toBe(500);
    });

    it('has correct maximum order amount', () => {
      expect(APP_CONFIG.MAX_ORDER_CENTS).toBe(10000);
    });

    it('has default tip percentages', () => {
      expect(APP_CONFIG.DEFAULT_TIP_PERCENTAGES).toEqual([15, 18, 20, 25]);
    });

    it('has correct timeout values', () => {
      expect(APP_CONFIG.ORDER_TIMEOUT_MINUTES).toBe(30);
      expect(APP_CONFIG.SESSION_TIMEOUT_HOURS).toBe(24);
    });

    it('has correct delivery radius', () => {
      expect(APP_CONFIG.DELIVERY_RADIUS_KM).toBe(5);
    });

    it('has correct cart limits', () => {
      expect(APP_CONFIG.MAX_CART_ITEMS).toBe(20);
    });
  });

  describe('ORDER_STATUS_LABELS', () => {
    it('has labels for all order statuses', () => {
      expect(ORDER_STATUS_LABELS[OrderStatus.CREATED]).toBe('Order Placed');
      expect(ORDER_STATUS_LABELS[OrderStatus.ACCEPTED]).toBe('Accepted');
      expect(ORDER_STATUS_LABELS[OrderStatus.PICKED_UP]).toBe('Picked Up');
      expect(ORDER_STATUS_LABELS[OrderStatus.OUT_FOR_DELIVERY]).toBe('Out for Delivery');
      expect(ORDER_STATUS_LABELS[OrderStatus.DELIVERED]).toBe('Delivered');
      expect(ORDER_STATUS_LABELS[OrderStatus.CANCELLED]).toBe('Cancelled');
    });

    it('covers all order status enum values', () => {
      const statusKeys = Object.keys(OrderStatus);
      const labelKeys = Object.keys(ORDER_STATUS_LABELS);
      
      statusKeys.forEach(key => {
        expect(labelKeys).toContain(OrderStatus[key as keyof typeof OrderStatus]);
      });
    });
  });

  describe('PAYMENT_STATUS_LABELS', () => {
    it('has labels for all payment statuses', () => {
      expect(PAYMENT_STATUS_LABELS[PaymentStatus.PENDING]).toBe('Payment Pending');
      expect(PAYMENT_STATUS_LABELS[PaymentStatus.APPROVED]).toBe('Payment Approved');
      expect(PAYMENT_STATUS_LABELS[PaymentStatus.FAILED]).toBe('Payment Failed');
      expect(PAYMENT_STATUS_LABELS[PaymentStatus.REFUNDED]).toBe('Refunded');
    });
  });

  describe('USER_ROLE_LABELS', () => {
    it('has labels for all user roles', () => {
      expect(USER_ROLE_LABELS[UserRole.STUDENT]).toBe('Student');
      expect(USER_ROLE_LABELS[UserRole.DELIVERY_PARTNER]).toBe('Delivery Partner');
      expect(USER_ROLE_LABELS[UserRole.ADMIN]).toBe('Administrator');
    });
  });

  describe('DIETARY_TAG_LABELS', () => {
    it('has labels for all dietary tags', () => {
      expect(DIETARY_TAG_LABELS[DietaryTag.VEGETARIAN]).toBe('Vegetarian');
      expect(DIETARY_TAG_LABELS[DietaryTag.VEGAN]).toBe('Vegan');
      expect(DIETARY_TAG_LABELS[DietaryTag.GLUTEN_FREE]).toBe('Gluten Free');
      expect(DIETARY_TAG_LABELS[DietaryTag.DAIRY_FREE]).toBe('Dairy Free');
      expect(DIETARY_TAG_LABELS[DietaryTag.NUT_FREE]).toBe('Nut Free');
      expect(DIETARY_TAG_LABELS[DietaryTag.HALAL]).toBe('Halal');
      expect(DIETARY_TAG_LABELS[DietaryTag.KOSHER]).toBe('Kosher');
      expect(DIETARY_TAG_LABELS[DietaryTag.SPICY]).toBe('Spicy');
      expect(DIETARY_TAG_LABELS[DietaryTag.ORGANIC]).toBe('Organic');
    });

    it('covers all dietary tag enum values', () => {
      const tagKeys = Object.keys(DietaryTag);
      const labelKeys = Object.keys(DIETARY_TAG_LABELS);
      
      tagKeys.forEach(key => {
        expect(labelKeys).toContain(DietaryTag[key as keyof typeof DietaryTag]);
      });
    });
  });

  describe('COLORS', () => {
    it('has primary brand colors', () => {
      expect(COLORS.PRIMARY).toBe('#007AFF');
      expect(COLORS.SECONDARY).toBe('#5856D6');
    });

    it('has semantic colors', () => {
      expect(COLORS.SUCCESS).toBe('#34C759');
      expect(COLORS.WARNING).toBe('#FF9500');
      expect(COLORS.ERROR).toBe('#FF3B30');
    });

    it('has layout colors', () => {
      expect(COLORS.BACKGROUND).toBe('#F2F2F7');
      expect(COLORS.SURFACE).toBe('#FFFFFF');
      expect(COLORS.BORDER).toBe('#C6C6C8');
    });

    it('has text colors', () => {
      expect(COLORS.TEXT_PRIMARY).toBe('#000000');
      expect(COLORS.TEXT_SECONDARY).toBe('#8E8E93');
    });
  });

  describe('SPACING', () => {
    it('has consistent spacing scale', () => {
      expect(SPACING.XS).toBe(4);
      expect(SPACING.SM).toBe(8);
      expect(SPACING.MD).toBe(16);
      expect(SPACING.LG).toBe(24);
      expect(SPACING.XL).toBe(32);
      expect(SPACING.XXL).toBe(48);
    });

    it('follows 4px base unit', () => {
      Object.values(SPACING).forEach(value => {
        expect(value % 4).toBe(0);
      });
    });
  });

  describe('TYPOGRAPHY', () => {
    it('has font size scale', () => {
      expect(TYPOGRAPHY.FONT_SIZE.XS).toBe(12);
      expect(TYPOGRAPHY.FONT_SIZE.SM).toBe(14);
      expect(TYPOGRAPHY.FONT_SIZE.MD).toBe(16);
      expect(TYPOGRAPHY.FONT_SIZE.LG).toBe(18);
      expect(TYPOGRAPHY.FONT_SIZE.XL).toBe(20);
      expect(TYPOGRAPHY.FONT_SIZE.XXL).toBe(24);
      expect(TYPOGRAPHY.FONT_SIZE.XXXL).toBe(32);
    });

    it('has font weight scale', () => {
      expect(TYPOGRAPHY.FONT_WEIGHT.REGULAR).toBe('400');
      expect(TYPOGRAPHY.FONT_WEIGHT.MEDIUM).toBe('500');
      expect(TYPOGRAPHY.FONT_WEIGHT.SEMIBOLD).toBe('600');
      expect(TYPOGRAPHY.FONT_WEIGHT.BOLD).toBe('700');
    });
  });
});