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
  demoEmail: string | null;
  loading: boolean;
  passwordRecovery: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null; confirmationRequired: boolean }>;
  resendSignupConfirmation: (email: string) => Promise<{ error: string | null }>;
  signInWithProvider: (provider: OAuthProvider) => Promise<{ error: string | null }>;
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  clearPasswordRecovery: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function friendlyError(message: string): string {
  if (message.includes('Invalid login credentials')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (message.includes('already registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (message.includes('Password should be at least')) {
    return 'Your password must be at least 6 characters long.';
  }
  if (message.includes('valid email')) {
    return 'Please enter a valid email address.';
  }
  if (message.includes('rate limit') || message.includes('Too many') || message.includes('60 seconds')) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (message.includes('provider is not enabled')) {
    return 'This sign-in method is not enabled yet. Please use email and password.';
  }
  return message;
}

function appRedirectUrl(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

function dashboardRedirectUrl(): string {
  return new URL('dashboard.html', window.location.href).toString();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [demoEmail, setDemoEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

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
      (event, nextSession) => {
        setSession(nextSession);
        if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
        if (event === 'SIGNED_OUT') setPasswordRecovery(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      demoEmail,
      loading,
      passwordRecovery,
      async signIn(email, password) {
        if (!supabaseConfigured) {
          setDemoEmail(email);
          sessionStorage.setItem('skillai-demo-email', email);
          return { error: null };
        }

        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return { error: error ? friendlyError(error.message) : null };
      },
      async signUp(email, password) {
        if (!supabaseConfigured) {
          setDemoEmail(email);
          sessionStorage.setItem('skillai-demo-email', email);
          return { error: null, confirmationRequired: false };
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: appRedirectUrl() },
        });
        return {
          error: error ? friendlyError(error.message) : null,
          confirmationRequired: !data.session,
        };
      },
      async resendSignupConfirmation(email) {
        if (!supabaseConfigured) {
          return { error: 'Email verification is not configured. Add the Supabase URL and anon key first.' };
        }
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email,
          options: { emailRedirectTo: appRedirectUrl() },
        });
        return { error: error ? friendlyError(error.message) : null };
      },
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
      async requestPasswordReset(email) {
        if (!supabaseConfigured) {
          return { error: 'Password reset is not configured. Add the Supabase URL and anon key first.' };
        }
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: appRedirectUrl(),
        });
        return { error: error ? friendlyError(error.message) : null };
      },
      async updatePassword(newPassword) {
        if (!supabaseConfigured) {
          return { error: 'Password update is not configured. Add the Supabase URL and anon key first.' };
        }
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        return { error: error ? friendlyError(error.message) : null };
      },
      clearPasswordRecovery() {
        setPasswordRecovery(false);
      },
      async signOut() {
        if (supabaseConfigured) await supabase.auth.signOut();
        setDemoEmail(null);
        sessionStorage.removeItem('skillai-demo-email');
      },
    }),
    [session, demoEmail, loading, passwordRecovery]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
