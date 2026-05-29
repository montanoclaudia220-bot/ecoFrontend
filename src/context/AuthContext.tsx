import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  setStoredToken,
  setStoredUser,
} from '../api/http';
import type { AuthUser } from '../api/types';

type Session = {
  token: string;
  user: AuthUser;
};

type JwtPayload = {
  sub?: number;
  nombre?: string;
  correo?: string;
  rol?: string;
};

type AuthContextType = {
  session: Session | null;
  login: (token: string, user?: AuthUser) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64)) as JwtPayload;
  } catch {
    return null;
  }
}

function userFromToken(token: string): AuthUser {
  const payload = decodeJwt(token);
  return {
    id: payload?.sub,
    nombre: payload?.nombre || 'Administrador',
    correo: payload?.correo || 'admin@ecoruta.local',
    rol: payload?.rol || 'ADMIN',
  };
}

function readInitialSession(): Session | null {
  const token = getStoredToken();
  if (!token) return null;

  const storedUser = getStoredUser<AuthUser>();
  return {
    token,
    user: storedUser ?? userFromToken(token),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readInitialSession);

  const login = useCallback((token: string, user?: AuthUser) => {
    const nextUser = user ?? userFromToken(token);
    setStoredToken(token);
    setStoredUser(nextUser);
    setSession({ token, user: nextUser });
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
  }, []);

  useEffect(() => {
    window.addEventListener('ecoruta:unauthorized', logout);
    return () => window.removeEventListener('ecoruta:unauthorized', logout);
  }, [logout]);

  const value = useMemo(
    () => ({
      session,
      login,
      logout,
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
