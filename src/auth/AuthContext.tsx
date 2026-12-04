import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, toApiError, tokenStore } from '../lib/api';
import type { User } from '../lib/types';

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (v: { name: string; email: string; password: string; confirmPassword: string }) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (u: User | null) => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

// Login/signup responses vary by backend: {token, data:{user}} (Natours default)
// or {data:{data:user}}. Accept both.
function pickUser(body: any): User | null {
  return body?.data?.user ?? body?.data?.data ?? null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/users/me');
      setUser(pickUser(data));
    } catch {
      setUser(null);
      tokenStore.clear();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const finish = async (body: any): Promise<User> => {
    if (typeof body?.token === 'string') tokenStore.set(body.token);
    let u = pickUser(body);
    if (!u) {
      // Some backends return only a status; confirm the session via /users/me.
      const { data } = await api.get('/users/me');
      u = pickUser(data);
    }
    if (!u) throw new Error('Login succeeded but no user was returned.');
    setUser(u);
    qc.clear();
    return u;
  };

  const login: AuthState['login'] = async (email, password) => {
    try {
      const { data } = await api.post('/users/login', { email, password });
      return await finish(data);
    } catch (e) {
      throw toApiError(e);
    }
  };

  const signup: AuthState['signup'] = async (v) => {
    try {
      const { data } = await api.post('/users/signup', v);
      return await finish(data);
    } catch (e) {
      throw toApiError(e);
    }
  };

  const logout = async () => {
    try {
      await api.get('/users/logout');
    } catch {
      /* clear locally regardless */
    }
    tokenStore.clear();
    setUser(null);
    qc.clear();
  };

  return (
    <Ctx.Provider value={{ user, loading, login, signup, logout, setUser, refresh }}>{children}</Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
}
