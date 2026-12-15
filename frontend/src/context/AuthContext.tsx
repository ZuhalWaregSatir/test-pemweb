import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  clearAuthSession,
  fetchStaffMe,
  getStoredTokens,
  getStoredUser,
  loginStaff,
  saveAuthSession,
} from "../lib/api";
import type { AuthUser } from "../types/api";

interface AuthContextValue {
  user: AuthUser | null;
  isChecking: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [isChecking, setIsChecking] = useState<boolean>(() => Boolean(getStoredTokens().access));

  useEffect(() => {
    const { access } = getStoredTokens();
    if (!access) {
      setIsChecking(false);
      return;
    }

    let cancelled = false;
    fetchStaffMe()
      .then((me) => {
        if (!cancelled) {
          setUser(me);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearAuthSession();
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsChecking(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const data = await loginStaff(username, password);
    if (!data.user.is_staff) {
      clearAuthSession();
      throw new Error("Akun Anda tidak memiliki hak akses pengurus staf.");
    }
    saveAuthSession(data);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isChecking,
        isAuthenticated: Boolean(user && user.is_staff && getStoredTokens().access),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return ctx;
}
