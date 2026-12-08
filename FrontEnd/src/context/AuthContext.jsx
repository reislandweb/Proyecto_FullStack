import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './useAuth.js';

// [BACKEND] Ajusta /api/auth/me y /api/auth/logout si tu backend usa otras rutas o devuelve otra estructura
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/me', { credentials: 'include' });
      if (!response.ok) {
        setUser(null);
        return null;
      }
      const data = await response.json().catch(() => null);
      const currentUser = data?.user ?? data?.data ?? (data && typeof data === 'object' ? data : null);
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' });
        if (!active) return;

        if (!response.ok) {
          setUser(null);
          return;
        }

        const data = await response.json().catch(() => null);
        if (!active) return;

        const currentUser = data?.user ?? data?.data ?? (data && typeof data === 'object' ? data : null);
        setUser(currentUser);
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      setUser(null);
    }
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    loading,
    refreshUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}