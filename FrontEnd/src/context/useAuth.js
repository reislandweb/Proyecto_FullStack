import { createContext, useContext } from 'react';

// [BACKEND] Cuando conectemos AuthProvider con /api/auth/me, este contexto proveerá user, isAuthenticated, loading y logout
export const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  loading: false,
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}