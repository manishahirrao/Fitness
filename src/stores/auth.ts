import { create } from 'zustand';
import { User } from '@supabase/supabase-js';

interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: 'customer' | 'manager' | 'admin';
  is_blocked: boolean;
}

interface AuthStore {
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  setSession: (user: User | null, profile: Profile | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  profile: null,
  isLoading: true,
  setSession: (user, profile) => set({ user, profile, isLoading: false }),
  logout: () => set({ user: null, profile: null, isLoading: false }),
}));
