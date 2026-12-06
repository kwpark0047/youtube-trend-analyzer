'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { neonClient, type UserSettings } from '@/lib/neon';

type Auth = NonNullable<typeof neonClient>['auth'];
type Session = NonNullable<NonNullable<Awaited<ReturnType<Auth['getSession']>>['data']>['session']>;
type User = Session['user'];
const unconfigured = '계정 서비스가 아직 설정되지 않았습니다.';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  settings: UserSettings | null;
  authLoading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const settingsLoaded = useRef<string | null>(null);
  const currentUserId = useRef<string | null>(null);

  const loadSettings = useCallback(async (userId: string) => {
    if (!neonClient || settingsLoaded.current === userId) return;
    settingsLoaded.current = userId;
    const { data, error } = await neonClient
      .from('user_settings')
      .select('youtube_api_key, default_region, fetch_count')
      .eq('user_id', userId)
      .maybeSingle();
    if (settingsLoaded.current !== userId) return;
    if (error) settingsLoaded.current = null;
    if (data) setSettings(data as UserSettings);
  }, []);

  const applySession = useCallback((nextSession: Session | null) => {
    const nextUser = nextSession?.user ?? null;
    const id = nextUser?.id ?? null;
    if (currentUserId.current !== id) {
      currentUserId.current = id;
      settingsLoaded.current = null;
      setSettings(null);
    }
    setSession(nextSession);
    setUser(nextUser);
    if (id) void loadSettings(id);
    setAuthLoading(false);
  }, [loadSettings]);

  useEffect(() => {
    if (!neonClient) {
      setAuthLoading(false);
      return;
    }
    let active = true;
    let sessionChanged = false;
    const { data: { subscription } } = neonClient.auth.onAuthStateChange((event, nextSession) => {
      if (!active || event === 'INITIAL_SESSION') return;
      sessionChanged = true;
      applySession(nextSession);
    });
    neonClient.auth.getSession().then(({ data }) => {
      if (active && !sessionChanged) applySession(data?.session ?? null);
    }).catch(() => {
      if (active && !sessionChanged) applySession(null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [applySession]);

  const signInWithEmail = async (email: string, password: string) => {
    if (!neonClient) return { error: unconfigured };
    const { data, error } = await neonClient.auth.signInWithPassword({ email, password });
    if (!error && data.session) applySession(data.session);
    return { error: error?.message ?? null };
  };

  const signUpWithEmail = async (email: string, password: string) => {
    if (!neonClient) return { error: unconfigured };
    const { data, error } = await neonClient.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (!error && data.session) applySession(data.session);
    return { error: error?.message ?? null };
  };

  const signInWithGoogle = async () => {
    if (!neonClient) return { error: unconfigured };
    const { error } = await neonClient.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    const result = await neonClient?.auth.signOut();
    if (result && !result.error) applySession(null);
  };

  const updateSettings = async (updates: Partial<UserSettings>) => {
    if (!neonClient || !user) return { error: '로그인이 필요합니다.' };
    const { error } = await neonClient
      .from('user_settings')
      .upsert({ user_id: user.id, ...updates }, { onConflict: 'user_id' });
    if (!error && currentUserId.current === user.id) setSettings((prev) => ({ ...({ youtube_api_key: '', default_region: 'KR', fetch_count: 100 }), ...prev, ...updates }));
    return { error: error?.message ?? null };
  };

  return (
    <AuthContext.Provider value={{
      user, session, settings, authLoading,
      signInWithEmail, signUpWithEmail, signInWithGoogle, signOut, updateSettings,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
