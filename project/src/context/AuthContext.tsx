import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

type OAuthProvider = 'google' | 'github';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signInWithProvider: (provider: OAuthProvider) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function friendlyError(message: string): string {
  if (message.includes('rate limit') || message.includes('Too many') || message.includes('60 seconds')) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (message.includes('provider is not enabled')) {
    return 'This sign-in method is not enabled yet. Enable Google or GitHub in Supabase to continue.';
  }
  return message;
}

function dashboardRedirectUrl(): string {
  return new URL('dashboard.html', window.location.href).toString();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => setSession(nextSession)
    );

    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      async signInWithProvider(provider) {
        if (!supabaseConfigured) {
          return {
            error: `${provider === 'google' ? 'Google' : 'GitHub'} sign-in is not configured. Add the Supabase URL and anon key to enable OAuth.`,
          };
        }
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: dashboardRedirectUrl() },
        });
        return { error: error ? friendlyError(error.message) : null };
      },
    }),
    [session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
