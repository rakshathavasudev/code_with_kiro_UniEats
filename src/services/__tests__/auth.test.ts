import { authService } from '../auth';
import { supabase } from '../supabase';
import * as SecureStore from 'expo-secure-store';
import { UserRole } from '@/types';

// Mock dependencies
jest.mock('../supabase');
jest.mock('expo-secure-store');

const mockSupabase = supabase as jest.Mocked<typeof supabase>;
const mockSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signIn', () => {
    it('successfully signs in a user', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      const mockSession = {
        access_token: 'access-token',
        refresh_token: 'refresh-token',
        expires_at: 1234567890,
      };
      const mockProfile = {
        id: 'profile-123',
        user_id: 'user-123',
        role: UserRole.STUDENT,
        full_name: 'Test User',
      };

      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockProfile,
          error: null,
        }),
      } as any);

      const result = await authService.signIn({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith(
        'access_token',
        'access-token'
      );
      expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith(
        'refresh_token',
        'refresh-token'
      );

      expect(result).toEqual({
        user: mockProfile,
        session: {
          access_token: 'access-token',
          refresh_token: 'refresh-token',
          expires_at: 1234567890,
        },
      });
    });

    it('handles sign in error', async () => {
      const mockError = new Error('Invalid credentials');
      
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      });

      const result = await authService.signIn({
        email: 'test@example.com',
        password: 'wrongpassword',
      });

      expect(result).toEqual({ error: mockError });
    });
  });

  describe('signUp', () => {
    it('successfully signs up a user', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      const mockProfile = {
        id: 'profile-123',
        user_id: 'user-123',
        role: UserRole.STUDENT,
        full_name: 'Test User',
      };

      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: mockUser, session: null },
        error: null,
      });

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockProfile,
          error: null,
        }),
      } as any);

      const result = await authService.signUp({
        email: 'test@example.com',
        password: 'password123',
        full_name: 'Test User',
        role: UserRole.STUDENT,
      });

      expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: {
            full_name: 'Test User',
            role: UserRole.STUDENT,
            phone_number: undefined,
          },
        },
      });

      expect(result).toEqual({
        user: mockProfile,
        requires_verification: true,
      });
    });

    it('handles sign up error', async () => {
      const mockError = new Error('Email already exists');
      
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      });

      const result = await authService.signUp({
        email: 'test@example.com',
        password: 'password123',
        full_name: 'Test User',
        role: UserRole.STUDENT,
      });

      expect(result).toEqual({ error: mockError });
    });
  });

  describe('signOut', () => {
    it('successfully signs out a user', async () => {
      mockSupabase.auth.signOut.mockResolvedValue({ error: null });

      const result = await authService.signOut();

      expect(mockSupabase.auth.signOut).toHaveBeenCalled();
      expect(mockSecureStore.deleteItemAsync).toHaveBeenCalledWith('access_token');
      expect(mockSecureStore.deleteItemAsync).toHaveBeenCalledWith('refresh_token');
      expect(result).toEqual({ error: null });
    });

    it('handles sign out error', async () => {
      const mockError = new Error('Sign out failed');
      mockSupabase.auth.signOut.mockResolvedValue({ error: mockError });

      const result = await authService.signOut();

      expect(result).toEqual({ error: mockError });
    });
  });

  describe('getCurrentUser', () => {
    it('returns current user', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const result = await authService.getCurrentUser();

      expect(result).toEqual(mockUser);
    });

    it('returns null on error', async () => {
      mockSupabase.auth.getUser.mockRejectedValue(new Error('Network error'));

      const result = await authService.getCurrentUser();

      expect(result).toBeNull();
    });
  });

  describe('getSession', () => {
    it('returns current session', async () => {
      const mockSession = {
        access_token: 'access-token',
        refresh_token: 'refresh-token',
      };
      
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const result = await authService.getSession();

      expect(result).toEqual(mockSession);
    });

    it('returns null on error', async () => {
      mockSupabase.auth.getSession.mockRejectedValue(new Error('Network error'));

      const result = await authService.getSession();

      expect(result).toBeNull();
    });
  });

  describe('refreshSession', () => {
    it('refreshes session and stores tokens', async () => {
      const mockSession = {
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
      };
      
      mockSupabase.auth.refreshSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const result = await authService.refreshSession();

      expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith(
        'access_token',
        'new-access-token'
      );
      expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith(
        'refresh_token',
        'new-refresh-token'
      );
      expect(result).toEqual(mockSession);
    });
  });

  describe('resetPassword', () => {
    it('sends password reset email', async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null });

      const result = await authService.resetPassword('test@example.com');

      expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'test@example.com',
        { redirectTo: 'universityeats://reset-password' }
      );
      expect(result).toEqual({ error: null });
    });

    it('handles reset password error', async () => {
      const mockError = new Error('Email not found');
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({ error: mockError });

      const result = await authService.resetPassword('test@example.com');

      expect(result).toEqual({ error: mockError });
    });
  });
});