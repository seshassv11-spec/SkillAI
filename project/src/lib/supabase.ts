import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ??
  (import.meta.env.SUPABASE_URL as string | undefined) ??
  '';

const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ??
  (import.meta.env.SUPABASE_ANON_KEY as string | undefined) ??
  '';

export const onGitHubPages = import.meta.env.BASE_URL === '/SkillAI/';
if (location.hash.startsWith('#invite=')) history.replaceState(null, '', location.pathname);
sessionStorage.removeItem('skillai-tutor');
sessionStorage.removeItem('skillai-demo-email');

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);
