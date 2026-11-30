import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';
import type { User, AuthState, LoginRequest, LoginResponse, OTPVerifyRequest, OTPVerifyResponse } from '@/types';

interface AuthStore extends AuthState {
  login: (phone: string) => Promise<LoginResponse>;
  verifyOTP: (phone: string, otp: string) => Promise<OTPVerifyResponse>;
  logout: () => void;
  setUser: (user: User) => void;
  updateUser: (data: Partial<User>) => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (phone: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post<LoginResponse>('/auth/login/phone', { phone });
          set({ isLoading: false });
          return response.data;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      verifyOTP: async (phone: string, otp: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post<OTPVerifyResponse>('/auth/verify/otp', { phone, otp });
          const data = response.data;
          
          if (data.success && data.access_token && data.refresh_token) {
            api.setTokens(data.access_token, data.refresh_token);
            set({
              user: data.user!,
              accessToken: data.access_token,
              refreshToken: data.refresh_token,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            set({ isLoading: false });
          }
          return data;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        api.clearTokens();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        });
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      updateUser: (data: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...data } });
        }
      },

      checkAuth: async () => {
        const { accessToken, refreshToken } = get();
        if (!accessToken || !refreshToken) return;

        try {
          api.setTokens(accessToken, refreshToken);
          const response = await api.get<User>('/users/me');
          set({ user: response.data, isAuthenticated: true });
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
);