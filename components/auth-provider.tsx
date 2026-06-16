"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AUTH_SESSION_CHANGE_EVENT,
  clearStoredSession,
  getStoredSession,
  saveStoredSession,
  type AuthSession,
} from "@/lib/auth-storage";
import { loginUser, type LoginPayload } from "@/lib/api/auth";

interface AuthContextValue {
  isAuthenticated: boolean;
  isHydrated: boolean;
  session: AuthSession | null;
  token: string | null;
  login: (payload: LoginPayload) => Promise<AuthSession>;
  logout: () => void;
  setSession: (session: AuthSession | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const syncSession = () => {
      setSessionState(getStoredSession());
      setIsHydrated(true);
    };

    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener(AUTH_SESSION_CHANGE_EVENT, syncSession);

    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener(AUTH_SESSION_CHANGE_EVENT, syncSession);
    };
  }, []);

  const setSession = useCallback((nextSession: AuthSession | null) => {
    if (nextSession) {
      saveStoredSession(nextSession);
      setSessionState(nextSession);
      return;
    }

    clearStoredSession();
    setSessionState(null);
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const nextSession = await loginUser(payload);
    saveStoredSession(nextSession);
    setSessionState(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setSessionState(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: Boolean(session?.accessToken),
      isHydrated,
      session,
      token: session?.accessToken ?? null,
      login,
      logout,
      setSession,
    }),
    [isHydrated, login, logout, session, setSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
