"use client";

import { createContext, useCallback, useEffect, useMemo, useState } from "react";

import { api } from "@/lib/api";
import {
  clearStoredAuth,
  getAccessToken,
  getStoredUser,
  setAccessToken,
  setRefreshToken,
  setStoredUser
} from "@/lib/storage";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState({ loading: true });

  const initialize = useCallback(async () => {
    const token = getAccessToken();
    const storedUser = getStoredUser();

    if (!token) {
      setStatus({ loading: false });
      return;
    }

    if (storedUser) {
      setUser(storedUser);
    }

    try {
      const response = await api.get("/auth/me");
      setUser(response.data);
      setStoredUser(response.data);
    } catch (err) {
      clearStoredAuth();
      setUser(null);
    } finally {
      setStatus({ loading: false });
    }
  }, []);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const login = useCallback(async (credentials) => {
    const response = await api.post("/auth/login", credentials, { auth: false });
    const payload = response.data;

    setAccessToken(payload.accessToken);
    setRefreshToken(payload.refreshToken);
    setStoredUser(payload.user);
    setUser(payload.user);

    return payload.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout", null, { auth: true });
    } catch (err) {
      // Intentional: allow logout even if API fails.
    }

    clearStoredAuth();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      login,
      logout,
      setUser
    }),
    [user, status, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
