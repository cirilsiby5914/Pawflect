import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getSupabaseClient } from '../lib/supabase';
import type { UserSession } from '../types/store';

interface AuthContextValue {
  user: UserSession | null;
  isAdmin: boolean;
  loading: boolean;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginCustomer: (email: string, name?: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const SESSION_KEY = 'pawflect_session_v1';
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as UserSession) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;

    sb.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) {
        const u = data.session.user;
        const { data: profile } = await sb
          .from('profiles')
          .select('role, full_name')
          .eq('id', u.id)
          .single();
        const sessionObj: UserSession = {
          id: u.id,
          email: u.email || '',
          full_name: profile?.full_name || u.email || 'Member',
          role: profile?.role === 'admin' ? 'admin' : 'customer',
        };
        setUser(sessionObj);
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
      }
    });
  }, []);

  const loginAdmin = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      const sb = getSupabaseClient();
      if (sb) {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error || !data.user) {
          return { ok: false, error: error?.message || 'Invalid credentials' };
        }
        const { data: profile } = await sb
          .from('profiles')
          .select('role, full_name')
          .eq('id', data.user.id)
          .single();

        if (profile?.role !== 'admin') {
          await sb.auth.signOut();
          return { ok: false, error: 'Access denied: Admin role required.' };
        }
        const sessionObj: UserSession = {
          id: data.user.id,
          email: data.user.email || email,
          full_name: profile.full_name || 'Pawflect Admin',
          role: 'admin',
        };
        setUser(sessionObj);
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
        return { ok: true };
      }

      // Local mode admin authentication
      if (
        email.trim().toLowerCase() === 'admin@pawflect.com' &&
        password === 'pawflect2026'
      ) {
        const sessionObj: UserSession = {
          id: 'local-admin',
          email: 'admin@pawflect.com',
          full_name: 'Pawflect Admin',
          role: 'admin',
        };
        setUser(sessionObj);
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
        return { ok: true };
      }
      return { ok: false, error: 'Invalid admin email or password.' };
    } finally {
      setLoading(false);
    }
  }, []);

  const loginCustomer = useCallback(async (email: string, name?: string) => {
    const sessionObj: UserSession = {
      id: `cust-${Date.now()}`,
      email: email.trim(),
      full_name: name?.trim() || email.split('@')[0],
      role: 'customer',
    };
    setUser(sessionObj);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    const sb = getSupabaseClient();
    if (sb) await sb.auth.signOut();
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        loading,
        loginAdmin,
        loginCustomer,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
