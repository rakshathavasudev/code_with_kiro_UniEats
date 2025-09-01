import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import type { Venue, MenuItem } from '@/types';

export function useVenues() {
  return useQuery({
    queryKey: ['venues'],
    queryFn: () => apiService.getVenues(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useVenue(venueId: string) {
  return useQuery({
    queryKey: ['venue', venueId],
    queryFn: () => apiService.getVenueById(venueId),
    enabled: !!venueId,
  });
}

export function useMenuItems(venueId: string) {
  return useQuery({
    queryKey: ['menuItems', venueId],
    queryFn: () => apiService.getMenuItems(venueId),
    enabled: !!venueId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}