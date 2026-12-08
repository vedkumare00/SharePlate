"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  apiFetch,
  clearStoredAuth,
  getStoredToken,
  setStoredAuth,
  setUnauthorizedHandler,
  type AuthUser,
  type MeResponse,
} from "@/lib/api";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginWithToken: (nextToken: string, nextUser: AuthUser) => void;
  logout: (redirectTo?: string) => void;
  refreshUser: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSessionState = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      clearSessionState();
      return null;
    }

    try {
      const data = await apiFetch<MeResponse>("/api/auth/me", {
        token: activeToken,
      });
      if (!data?.user) {
        clearSessionState();
        return null;
      }
      setStoredAuth(activeToken, data.user);
      setToken(activeToken);
      setUser(data.user);
      return data.user;
    } catch {
      clearSessionState();
      return null;
    }
  }, [clearSessionState]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const storedToken = getStoredToken();
      if (!storedToken) {
        clearSessionState();
        if (active) setIsLoading(false);
        return;
      }

      try {
        const data = await apiFetch<MeResponse>("/api/auth/me", {
          token: storedToken,
        });
        if (!active) return;
        if (data?.user) {
          setStoredAuth(storedToken, data.user);
          setToken(storedToken);
          setUser(data.user);
        } else {
          clearSessionState();
        }
      } catch {
        if (active) {
          clearSessionState();
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, [clearSessionState]);

  const loginWithToken = useCallback((nextToken: string, nextUser: AuthUser) => {
    setStoredAuth(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
    setIsLoading(false);
  }, []);

  const logout = useCallback(
    (redirectTo = "/login") => {
      clearSessionState();
      setIsLoading(false);
      router.replace(redirectTo);
    },
    [clearSessionState, router],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user && token),
      loginWithToken,
      logout,
      refreshUser,
    }),
    [user, token, isLoading, loginWithToken, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
