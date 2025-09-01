import { supabase } from './supabase';
import * as SecureStore from 'expo-secure-store';
import type { User, Session } from '@supabase/supabase-js';
import type { 
  UserRole, 
  UserProfile, 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest, 
  RegisterResponse 
} from '@/types';

export interface AuthService {
  signIn: (credentials: LoginRequest) => Promise<LoginResponse | { error: Error }>;
  signUp: (userData: RegisterRequest) => Promise<RegisterResponse | { error: Error }>;
  signOut: () => Promise<{ error: Error | null }>;
  getCurrentUser: () => Promise<User | null>;
  getSession: () => Promise<Session | null>;
  refreshSession: () => Promise<Session | null>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

class AuthServiceImpl implements AuthService {
  async signIn(credentials: LoginRequest): Promise<LoginResponse | { error: Error }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        return { error };
      }

      // Store session token securely
      if (data.session?.access_token) {
        await SecureStore.setItemAsync('access_token', data.session.access_token);
        await SecureStore.setItemAsync('refresh_token', data.session.refresh_token);
      }

      // Fetch user profile
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', data.user.id)
        .single();

      return {
        user: profile as UserProfile,
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at || 0,
        },
      };
    } catch (error) {
      return { error: error as Error };
    }
  }

  async signUp(userData: RegisterRequest): Promise<RegisterResponse | { error: Error }> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            full_name: userData.full_name,
            role: userData.role,
            phone_number: userData.phone_number,
            ...userData.additional_info,
          },
        },
      });

      if (error) {
        return { error };
      }

      // Create user profile
      if (data.user) {
        const { data: profile, error: profileError } = await supabase
          .from('user_profiles')
          .insert({
            user_id: data.user.id,
            role: userData.role,
            full_name: userData.full_name,
            phone_number: userData.phone_number,
          })
          .select()
          .single();

        if (profileError) {
          return { error: profileError };
        }

        return {
          user: profile as UserProfile,
          requires_verification: !data.user.email_confirmed_at,
        };
      }

      return { error: new Error('User creation failed') };
    } catch (error) {
      return { error: error as Error };
    }
  }

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      
      // Clear stored tokens
      await SecureStore.deleteItemAsync('access_token');
      await SecureStore.deleteItemAsync('refresh_token');
      
      return { error };
    } catch (error) {
      return { error: error as Error };
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user;
    } catch {
      return null;
    }
  }

  async getSession(): Promise<Session | null> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session;
    } catch {
      return null;
    }
  }

  async refreshSession(): Promise<Session | null> {
    try {
      const { data: { session } } = await supabase.auth.refreshSession();
      
      if (session?.access_token) {
        await SecureStore.setItemAsync('access_token', session.access_token);
        await SecureStore.setItemAsync('refresh_token', session.refresh_token);
      }
      
      return session;
    } catch {
      return null;
    }
  }

  async resetPassword(email: string) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'universityeats://reset-password',
      });
      
      return { error };
    } catch (error) {
      return { error: error as Error };
    }
  }
}

export const authService = new AuthServiceImpl();