import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MenuItem, CartItem, CartSummary, MenuItemOption } from '@/types';
import { APP_CONFIG } from '@/constants';

interface CartState extends CartSummary {
  // CartSummary already includes all the fields we need
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: { menuItem: MenuItem; quantity: number } }
  | { type: 'UPDATE_QUANTITY'; payload: { menuItemId: string; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: { menuItemId: string } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartState };

interface CartContextType extends CartState {
  addItem: (menuItem: MenuItem, quantity: number) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
  isCartEmpty: boolean;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

const CART_STORAGE_KEY = 'university_eats_cart';
const { DELIVERY_FEE_CENTS, TAX_RATE } = APP_CONFIG;

function calculateTotals(items: CartItem[]): Pick<CartState, 'subtotalCents' | 'deliveryFeeCents' | 'taxCents' | 'totalCents'> {
  const subtotalCents = items.reduce((sum, item) => sum + (item.priceCents * item.quantity), 0);
  const deliveryFeeCents = items.length > 0 ? DELIVERY_FEE_CENTS : 0;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + deliveryFeeCents + taxCents;

  return {
    subtotalCents,
    deliveryFeeCents,
    taxCents,
    totalCents,
  };
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { menuItem, quantity } = action.payload;
      
      // Check if adding from different venue
      if (state.venueId && state.venueId !== menuItem.venue_id) {
        // Clear cart and add new item from different venue
        const newItems: CartItem[] = [{
          menuItemId: menuItem.id,
          name: menuItem.name,
          priceCents: menuItem.price_cents,
          quantity,
        }];
        
        return {
          ...state,
          items: newItems,
          venueId: menuItem.venue_id,
          ...calculateTotals(newItems),
        };
      }

      // Add to existing cart
      const existingItemIndex = state.items.findIndex(item => item.menuItemId === menuItem.id);
      let newItems: CartItem[];

      if (existingItemIndex >= 0) {
        // Update existing item quantity
        newItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Add new item
        newItems = [
          ...state.items,
          {
            menuItemId: menuItem.id,
            name: menuItem.name,
            priceCents: menuItem.price_cents,
            quantity,
          },
        ];
      }

      return {
        ...state,
        items: newItems,
        venueId: menuItem.venue_id,
        ...calculateTotals(newItems),
      };
    }

    case 'UPDATE_QUANTITY': {
      const { menuItemId, quantity } = action.payload;
      
      if (quantity <= 0) {
        return cartReducer(state, { type: 'REMOVE_ITEM', payload: { menuItemId } });
      }

      const newItems = state.items.map(item =>
        item.menuItemId === menuItemId
          ? { ...item, quantity }
          : item
      );

      return {
        ...state,
        items: newItems,
        ...calculateTotals(newItems),
      };
    }

    case 'REMOVE_ITEM': {
      const { menuItemId } = action.payload;
      const newItems = state.items.filter(item => item.menuItemId !== menuItemId);
      
      return {
        ...state,
        items: newItems,
        venueId: newItems.length === 0 ? null : state.venueId,
        ...calculateTotals(newItems),
      };
    }

    case 'CLEAR_CART': {
      return {
        items: [],
        venueId: null,
        itemCount: 0,
        subtotalCents: 0,
        deliveryFeeCents: 0,
        taxCents: 0,
        totalCents: 0,
      };
    }

    case 'LOAD_CART': {
      return action.payload;
    }

    default:
      return state;
  }
}

const initialState: CartState = {
  items: [],
  venueId: null,
  itemCount: 0,
  subtotalCents: 0,
  deliveryFeeCents: 0,
  taxCents: 0,
  totalCents: 0,
};

interface CartProviderProps {
  children: React.ReactNode;
}

export function CartProvider({ children }: CartProviderProps): JSX.Element {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from storage on mount
  useEffect(() => {
    const loadCart = async (): Promise<void> => {
      try {
        const storedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);
        if (storedCart) {
          const parsedCart = JSON.parse(storedCart) as CartState;
          dispatch({ type: 'LOAD_CART', payload: parsedCart });
        }
      } catch (error) {
        console.error('Error loading cart from storage:', error);
      }
    };

    loadCart();
  }, []);

  // Save cart to storage whenever it changes
  useEffect(() => {
    const saveCart = async (): Promise<void> => {
      try {
        await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        console.error('Error saving cart to storage:', error);
      }
    };

    saveCart();
  }, [state]);

  const addItem = (menuItem: MenuItem, quantity: number): void => {
    dispatch({ type: 'ADD_ITEM', payload: { menuItem, quantity } });
  };

  const updateQuantity = (menuItemId: string, quantity: number): void => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { menuItemId, quantity } });
  };

  const removeItem = (menuItemId: string): void => {
    dispatch({ type: 'REMOVE_ITEM', payload: { menuItemId } });
  };

  const clearCart = (): void => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const isCartEmpty = state.items.length === 0;
  const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

  const value: CartContextType = {
    ...state,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    isCartEmpty,
    itemCount,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}