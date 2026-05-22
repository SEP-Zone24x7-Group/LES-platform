import { create } from 'zustand';
import { User, UserRole } from 'shared-domain/admin';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
  setRole: (role: UserRole) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: {
    id: '1',
    name: 'Admin User',
    email: 'admin@les.com',
    role: 'SUPER_ADMIN',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
    mfaEnabled: true,
  },
  isAuthenticated: true, // Defaulting to true for development
  login: (email, role) => set({
    user: {
      id: Math.random().toString(36).substr(2, 9),
      name: email.split('@')[0],
      email,
      role,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      mfaEnabled: true,
    },
    isAuthenticated: true,
  }),
  logout: () => set({ user: null, isAuthenticated: false }),
  setRole: (role: UserRole) => set((state) => ({
    user: state.user ? { ...state.user, role } : null
  })),
}));
