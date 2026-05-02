import { createContext, useEffect, useMemo, useState } from 'react';

export const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'janSamadhanAuth';
const PENDING_REG_STORAGE_KEY = 'janSamadhanPendingRegistration';

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      try {
        setAuthUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
    setIsHydrating(false);
  }, []);

  const login = (user) => {
    setAuthUser(user);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  };

  const logout = () => {
    setAuthUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const savePendingRegistration = (registrationPayload) => {
    sessionStorage.setItem(PENDING_REG_STORAGE_KEY, JSON.stringify(registrationPayload));
  };

  const getPendingRegistration = () => {
    const stored = sessionStorage.getItem(PENDING_REG_STORAGE_KEY);
    if (!stored) return null;

    try {
      return JSON.parse(stored);
    } catch {
      sessionStorage.removeItem(PENDING_REG_STORAGE_KEY);
      return null;
    }
  };

  const clearPendingRegistration = () => {
    sessionStorage.removeItem(PENDING_REG_STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      authUser,
      isHydrating,
      isAuthenticated: Boolean(authUser),
      role: authUser?.role ?? null,
      login,
      logout,
      savePendingRegistration,
      getPendingRegistration,
      clearPendingRegistration,
    }),
    [authUser, isHydrating]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
