"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AuthUser } from "@ai-tutor/types";
import { api, onSessionExpired } from "@/lib/api/client";
import { clearDrafts } from "@/lib/drafts";

// How the last login of this tab ended.
type Ended = "expired" | "logged-out" | null;

type AuthContextValue = {
  user: AuthUser | null;
  ended: Ended;
  isLoading: boolean;
  reloadUser: () => Promise<void>;
  setAuthenticatedUser: (user: AuthUser) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [ended, setEnded] = useState<Ended>(null);
  const signedIn = useRef(false);

  useEffect(() => { signedIn.current = user !== null; }, [user]);

  async function reloadUser() {
    try {
      const result = await api<{ user: AuthUser }>("/auth/me");
      setUser(result.user);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }

function setAuthenticatedUser(user: AuthUser) {
  setUser(user);
  setEnded(null);
  setIsLoading(false);
}

async function logout() {
  try {
    await api("/auth/logout", { method: "POST" });
  } finally {
    clearDrafts();
    setEnded("logged-out");
    setUser(null);
    setIsLoading(false);
  }
}

  useEffect(() => {
    onSessionExpired(() => {
      if (signedIn.current) setEnded("expired"); // a visitor who never logged in has nothing to expire
      setUser(null);
    });
    void reloadUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, ended, isLoading, reloadUser, setAuthenticatedUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}


