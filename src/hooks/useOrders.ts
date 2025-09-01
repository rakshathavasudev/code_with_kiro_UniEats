import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import { useAuth } from '@/providers/AuthProvider';
import type { CreateOrderRequest, AcceptOrderRequest, UpdateOrderStatusRequest } from '@/types';

export function useStudentOrders() {
  const { userProfile } = useAuth();
  
  return useQuery({
    queryKey: ['orders', 'student', userProfile?.id],
    queryFn: () => apiService.getOrdersByStudent(userProfile!.id),
    enabled: !!userProfile?.id && userProfile.role === 'student',
  });
}

export function useAvailableOrders() {
  const { userProfile } = useAuth();
  
  return useQuery({
    queryKey: ['orders', 'available'],
    queryFn: () => apiService.getAvailableOrders(),
    enabled: userProfile?.role === 'delivery_partner',
    refetchInterval: 10000, // Refetch every 10 seconds
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const { userProfile } = useAuth();
  
  return useMutation({
    mutationFn: (orderData: CreateOrderRequest) => apiService.createOrder(orderData),
    onSuccess: () => {
      // Invalidate student orders to refetch
      queryClient.invalidateQueries({ 
        queryKey: ['orders', 'student', userProfile?.id] 
      });
    },
  });
}

export function useAcceptOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (orderData: AcceptOrderRequest) => apiService.acceptOrder(orderData),
    onSuccess: () => {
      // Invalidate available orders to refetch
      queryClient.invalidateQueries({ 
        queryKey: ['orders', 'available'] 
      });
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (statusData: UpdateOrderStatusRequest) => apiService.updateOrderStatus(statusData),
    onSuccess: () => {
      // Invalidate all order queries to refetch
      queryClient.invalidateQueries({ 
        queryKey: ['orders'] 
      });
    },
  });
}