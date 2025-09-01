import { ApiService } from '../api';
import { supabase } from '../supabase';
import { UserRole, OrderStatus } from '@/types';

// Mock supabase
jest.mock('../supabase');
const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('ApiService', () => {
  let apiService: ApiService;

  beforeEach(() => {
    apiService = new ApiService();
    jest.clearAllMocks();
  });

  describe('getVenues', () => {
    it('fetches active venues successfully', async () => {
      const mockVenues = [
        {
          id: 'venue-1',
          name: 'Test Restaurant',
          address: '123 Test St',
          is_active: true,
        },
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: mockVenues,
          error: null,
        }),
      } as any);

      const result = await apiService.getVenues();

      expect(mockSupabase.from).toHaveBeenCalledWith('venues');
      expect(result).toEqual(mockVenues);
    });

    it('handles error when fetching venues', async () => {
      const mockError = new Error('Database error');

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: null,
          error: mockError,
        }),
      } as any);

      await expect(apiService.getVenues()).rejects.toThrow('Database error');
    });
  });

  describe('getVenueById', () => {
    it('fetches venue by id successfully', async () => {
      const mockVenue = {
        id: 'venue-1',
        name: 'Test Restaurant',
        address: '123 Test St',
      };

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockVenue,
          error: null,
        }),
      } as any);

      const result = await apiService.getVenueById('venue-1');

      expect(result).toEqual(mockVenue);
    });
  });

  describe('getMenuItems', () => {
    it('fetches menu items for venue successfully', async () => {
      const mockMenuItems = [
        {
          id: 'item-1',
          venue_id: 'venue-1',
          name: 'Test Burger',
          price_cents: 1299,
          is_available: true,
        },
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: mockMenuItems,
          error: null,
        }),
      } as any);

      const result = await apiService.getMenuItems('venue-1');

      expect(mockSupabase.from).toHaveBeenCalledWith('menu_items');
      expect(result).toEqual(mockMenuItems);
    });
  });

  describe('getUserProfile', () => {
    it('fetches user profile successfully', async () => {
      const mockProfile = {
        id: 'profile-1',
        user_id: 'user-1',
        role: UserRole.STUDENT,
        full_name: 'Test User',
      };

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockProfile,
          error: null,
        }),
      } as any);

      const result = await apiService.getUserProfile('user-1');

      expect(result).toEqual(mockProfile);
    });
  });

  describe('updateUserProfile', () => {
    it('updates user profile successfully', async () => {
      const mockUpdatedProfile = {
        id: 'profile-1',
        user_id: 'user-1',
        role: UserRole.STUDENT,
        full_name: 'Updated Name',
      };

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockUpdatedProfile,
          error: null,
        }),
      } as any);

      const result = await apiService.updateUserProfile('user-1', {
        full_name: 'Updated Name',
      });

      expect(result).toEqual(mockUpdatedProfile);
    });
  });

  describe('createOrder', () => {
    it('creates order successfully', async () => {
      const mockOrder = {
        id: 'order-1',
        student_id: 'user-1',
        venue_id: 'venue-1',
        status: OrderStatus.CREATED,
      };

      mockSupabase.functions.invoke.mockResolvedValue({
        data: mockOrder,
        error: null,
      });

      const orderData = {
        venue_id: 'venue-1',
        items: [
          {
            menu_item_id: 'item-1',
            quantity: 2,
          },
        ],
        delivery_address: '123 Test St',
      };

      const result = await apiService.createOrder(orderData);

      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('create-order', {
        body: orderData,
      });
      expect(result).toEqual(mockOrder);
    });
  });

  describe('getOrdersByStudent', () => {
    it('fetches student orders successfully', async () => {
      const mockOrders = [
        {
          id: 'order-1',
          student_id: 'user-1',
          status: OrderStatus.DELIVERED,
        },
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: mockOrders,
          error: null,
        }),
      } as any);

      const result = await apiService.getOrdersByStudent('user-1');

      expect(result).toEqual(mockOrders);
    });
  });

  describe('getAvailableOrders', () => {
    it('fetches available orders successfully', async () => {
      const mockOrders = [
        {
          id: 'order-1',
          status: OrderStatus.CREATED,
          delivery_partner_id: null,
        },
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: mockOrders,
          error: null,
        }),
      } as any);

      const result = await apiService.getAvailableOrders();

      expect(result).toEqual(mockOrders);
    });
  });

  describe('acceptOrder', () => {
    it('accepts order successfully', async () => {
      const mockOrder = {
        id: 'order-1',
        status: OrderStatus.ACCEPTED,
        delivery_partner_id: 'partner-1',
      };

      mockSupabase.functions.invoke.mockResolvedValue({
        data: mockOrder,
        error: null,
      });

      const acceptData = {
        order_id: 'order-1',
        delivery_partner_id: 'partner-1',
      };

      const result = await apiService.acceptOrder(acceptData);

      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('accept-order', {
        body: acceptData,
      });
      expect(result).toEqual(mockOrder);
    });
  });

  describe('updateOrderStatus', () => {
    it('updates order status successfully', async () => {
      const mockOrder = {
        id: 'order-1',
        status: OrderStatus.PICKED_UP,
      };

      mockSupabase.functions.invoke.mockResolvedValue({
        data: mockOrder,
        error: null,
      });

      const statusData = {
        order_id: 'order-1',
        status: OrderStatus.PICKED_UP,
        delivery_partner_id: 'partner-1',
      };

      const result = await apiService.updateOrderStatus(statusData);

      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('update-order-status', {
        body: statusData,
      });
      expect(result).toEqual(mockOrder);
    });
  });

  describe('subscribeToOrderUpdates', () => {
    it('sets up order subscription correctly', () => {
      const mockCallback = jest.fn();
      const mockChannel = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn(),
      };

      mockSupabase.channel.mockReturnValue(mockChannel);

      apiService.subscribeToOrderUpdates('order-1', mockCallback);

      expect(mockSupabase.channel).toHaveBeenCalledWith('order-order-1');
      expect(mockChannel.on).toHaveBeenCalledWith(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: 'id=eq.order-1',
        },
        expect.any(Function)
      );
      expect(mockChannel.subscribe).toHaveBeenCalled();
    });
  });

  describe('subscribeToAvailableOrders', () => {
    it('sets up available orders subscription correctly', () => {
      const mockCallback = jest.fn();
      const mockChannel = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn(),
      };

      mockSupabase.channel.mockReturnValue(mockChannel);

      // Mock getAvailableOrders for the callback
      jest.spyOn(apiService, 'getAvailableOrders').mockResolvedValue([]);

      apiService.subscribeToAvailableOrders(mockCallback);

      expect(mockSupabase.channel).toHaveBeenCalledWith('available-orders');
      expect(mockChannel.on).toHaveBeenCalledWith(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        expect.any(Function)
      );
      expect(mockChannel.subscribe).toHaveBeenCalled();
    });
  });
});