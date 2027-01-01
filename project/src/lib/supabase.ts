import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ??
  (import.meta.env.SUPABASE_URL as string | undefined) ??
  '';

const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ??
  (import.meta.env.SUPABASE_ANON_KEY as string | undefined) ??
  '';

export const pagesDemo = import.meta.env.VITE_PAGES_DEMO === 'true';
const invite = /^#invite=([a-z0-9-]{1,63})\.([\w-]{43})$/.exec(location.hash);
if (pagesDemo && invite && location.pathname.endsWith('/dashboard.html')) {
  history.replaceState(null, '', location.pathname);
  sessionStorage.setItem('skillai-demo-email', 'Guest@skillai.demo');
  sessionStorage.setItem('skillai-tutor', invite[1] + '.' + invite[2]);
}
const guest = pagesDemo && sessionStorage.getItem('skillai-demo-email') === 'Guest@skillai.demo';
export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey) && !guest;
export const tutorInvite = guest ? sessionStorage.getItem('skillai-tutor') : null;
if (!guest) sessionStorage.removeItem('skillai-tutor');

export const supabase = createClient(
  (!guest && supabaseUrl) || 'https://placeholder.supabase.co',
  (!guest && supabaseAnonKey) || 'placeholder-key'
);
