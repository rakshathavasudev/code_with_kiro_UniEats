import React from 'react';
import { render, act } from '@testing-library/react-native';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartProvider, useCart } from '../CartProvider';
import { MenuItem, DietaryTag } from '@/types';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage');
const mockAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

// Test component to access cart context
const TestComponent: React.FC = () => {
  const cart = useCart();
  
  return (
    <Text testID="cart-data">
      {JSON.stringify({
        itemCount: cart.itemCount,
        totalCents: cart.totalCents,
        isCartEmpty: cart.isCartEmpty,
        venueId: cart.venueId,
        itemsLength: cart.items.length,
      })}
    </Text>
  );
};

const mockMenuItem: MenuItem = {
  id: 'item-1',
  venue_id: 'venue-1',
  name: 'Test Burger',
  description: 'Delicious test burger',
  price_cents: 1299,
  category: 'Burgers',
  is_available: true,
  dietary_tags: [DietaryTag.GLUTEN_FREE],
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
};

const mockMenuItem2: MenuItem = {
  id: 'item-2',
  venue_id: 'venue-2',
  name: 'Test Pizza',
  description: 'Delicious test pizza',
  price_cents: 1599,
  category: 'Pizza',
  is_available: true,
  dietary_tags: [DietaryTag.VEGETARIAN],
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
};

describe('CartProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAsyncStorage.getItem.mockResolvedValue(null);
    mockAsyncStorage.setItem.mockResolvedValue();
  });

  it('provides initial empty cart state', () => {
    const { getByTestId } = render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    );

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    expect(cartData).toEqual({
      itemCount: 0,
      totalCents: 0,
      isCartEmpty: true,
      venueId: null,
      itemsLength: 0,
    });
  });

  it('loads cart from storage on mount', async () => {
    const storedCart = {
      items: [{
        menuItemId: 'item-1',
        name: 'Test Burger',
        priceCents: 1299,
        quantity: 2,
      }],
      venueId: 'venue-1',
      itemCount: 2,
      subtotalCents: 2598,
      deliveryFeeCents: 299,
      taxCents: 208,
      totalCents: 3105,
    };

    mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(storedCart));

    const { getByTestId } = render(
      <CartProvider>
        <TestComponent />
      </CartProvider>
    );

    // Wait for async storage to load
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    expect(cartData.itemsLength).toBe(1);
    expect(cartData.totalCents).toBe(3105);
    expect(cartData.venueId).toBe('venue-1');
  });

  it('adds item to cart', () => {
    let cartActions: any;

    const TestComponentWithActions: React.FC = () => {
      cartActions = useCart();
      return <TestComponent />;
    };

    const { getByTestId } = render(
      <CartProvider>
        <TestComponentWithActions />
      </CartProvider>
    );

    act(() => {
      cartActions.addItem(mockMenuItem, 2);
    });

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    expect(cartData.itemsLength).toBe(1);
    expect(cartData.itemCount).toBe(2);
    expect(cartData.venueId).toBe('venue-1');
    expect(cartData.isCartEmpty).toBe(false);
  });

  it('updates item quantity', () => {
    let cartActions: any;

    const TestComponentWithActions: React.FC = () => {
      cartActions = useCart();
      return <TestComponent />;
    };

    const { getByTestId } = render(
      <CartProvider>
        <TestComponentWithActions />
      </CartProvider>
    );

    act(() => {
      cartActions.addItem(mockMenuItem, 2);
      cartActions.updateQuantity('item-1', 5);
    });

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    expect(cartData.itemCount).toBe(5);
  });

  it('removes item from cart', () => {
    let cartActions: any;

    const TestComponentWithActions: React.FC = () => {
      cartActions = useCart();
      return <TestComponent />;
    };

    const { getByTestId } = render(
      <CartProvider>
        <TestComponentWithActions />
      </CartProvider>
    );

    act(() => {
      cartActions.addItem(mockMenuItem, 2);
      cartActions.removeItem('item-1');
    });

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    expect(cartData.itemsLength).toBe(0);
    expect(cartData.isCartEmpty).toBe(true);
    expect(cartData.venueId).toBe(null);
  });

  it('clears entire cart', () => {
    let cartActions: any;

    const TestComponentWithActions: React.FC = () => {
      cartActions = useCart();
      return <TestComponent />;
    };

    const { getByTestId } = render(
      <CartProvider>
        <TestComponentWithActions />
      </CartProvider>
    );

    act(() => {
      cartActions.addItem(mockMenuItem, 2);
      cartActions.clearCart();
    });

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    expect(cartData.itemsLength).toBe(0);
    expect(cartData.isCartEmpty).toBe(true);
    expect(cartData.totalCents).toBe(0);
  });

  it('clears cart when adding item from different venue', () => {
    let cartActions: any;

    const TestComponentWithActions: React.FC = () => {
      cartActions = useCart();
      return <TestComponent />;
    };

    const { getByTestId } = render(
      <CartProvider>
        <TestComponentWithActions />
      </CartProvider>
    );

    act(() => {
      cartActions.addItem(mockMenuItem, 2); // venue-1
      cartActions.addItem(mockMenuItem2, 1); // venue-2 (different venue)
    });

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    expect(cartData.itemsLength).toBe(1);
    expect(cartData.venueId).toBe('venue-2');
    expect(cartData.itemCount).toBe(1);
  });

  it('calculates totals correctly', () => {
    let cartActions: any;

    const TestComponentWithActions: React.FC = () => {
      cartActions = useCart();
      return <TestComponent />;
    };

    const { getByTestId } = render(
      <CartProvider>
        <TestComponentWithActions />
      </CartProvider>
    );

    act(() => {
      cartActions.addItem(mockMenuItem, 2); // 2 * 1299 = 2598 cents
    });

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    
    // Subtotal: 2598 cents
    // Delivery fee: 299 cents
    // Tax (8%): 208 cents (rounded)
    // Total: 2598 + 299 + 208 = 3105 cents
    expect(cartData.totalCents).toBe(3105);
  });

  it('removes quantity when updating to 0', () => {
    let cartActions: any;

    const TestComponentWithActions: React.FC = () => {
      cartActions = useCart();
      return <TestComponent />;
    };

    const { getByTestId } = render(
      <CartProvider>
        <TestComponentWithActions />
      </CartProvider>
    );

    act(() => {
      cartActions.addItem(mockMenuItem, 2);
      cartActions.updateQuantity('item-1', 0);
    });

    const cartData = JSON.parse(getByTestId('cart-data').props.children);
    expect(cartData.itemsLength).toBe(0);
    expect(cartData.isCartEmpty).toBe(true);
  });

  it('saves cart to storage when cart changes', async () => {
    let cartActions: any;

    const TestComponentWithActions: React.FC = () => {
      cartActions = useCart();
      return <TestComponent />;
    };

    render(
      <CartProvider>
        <TestComponentWithActions />
      </CartProvider>
    );

    act(() => {
      cartActions.addItem(mockMenuItem, 2);
    });

    // Wait for async storage save
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'university_eats_cart',
      expect.stringContaining('"venueId":"venue-1"')
    );
  });

  it('throws error when useCart is used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useCart must be used within a CartProvider');

    consoleSpy.mockRestore();
  });
});