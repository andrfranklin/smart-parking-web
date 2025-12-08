'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from 'react';

import { LoginRequest, LoginResponse } from '@/types/api';
import { getSmartParkingApi } from '@/lib/api/smartParkingApi';
import { getAccessToken, setAccessToken } from '@/lib/api/httpClient';

interface AuthContextValue {
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
  login: (payload: LoginRequest) => Promise<LoginResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getAccessToken());
  const [loading] = useState(false);

  const login = useCallback(async (payload: LoginRequest) => {
    const api = getSmartParkingApi();
    const resp = await api.login(payload);
    setToken(resp.accessToken);
    return resp;
  }, []);

  const logout = useCallback(() => {
    setAccessToken(null);
    setToken(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: !!token,
      token,
      loading,
      login,
      logout,
    }),
    [token, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return ctx;
}
