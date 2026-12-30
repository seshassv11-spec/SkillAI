import type { User } from '@supabase/supabase-js';

export function getProviderAvatarUrl(user: User | null | undefined): string {
  const metadata = user?.user_metadata;
  for (const field of ['picture', 'avatar_url'] as const) {
    const value = metadata?.[field];
    if (typeof value !== 'string' || !value.trim()) continue;

    try {
      const url = new URL(value);
      if (url.protocol === 'https:') return url.href;
    } catch {
      continue;
    }
  }
  return '';
}
