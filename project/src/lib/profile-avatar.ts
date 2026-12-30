import type { User } from '@supabase/supabase-js';

export function getProviderAvatarUrl(user: User | null | undefined): string {
  const getAvatarUrl = (metadata: Record<string, unknown> | null | undefined): string => {
    for (const field of ['picture', 'avatar_url'] as const) {
      const value = metadata?.[field];
      if (typeof value !== 'string' || !value.trim()) continue;

      try {
        const url = new URL(value.trim());
        if (url.protocol === 'https:') return url.href;
      } catch {
        continue;
      }
    }
    return '';
  };

  const userMetadataAvatar = getAvatarUrl(user?.user_metadata);
  if (userMetadataAvatar) return userMetadataAvatar;

  const identities = user?.identities ?? [];
  const preferredProvider = user?.app_metadata?.provider;
  const orderedIdentities = preferredProvider
    ? [
      ...identities.filter((identity) => identity.provider === preferredProvider),
      ...identities.filter((identity) => identity.provider !== preferredProvider),
    ]
    : identities;

  for (const identity of orderedIdentities) {
    const identityAvatar = getAvatarUrl(identity.identity_data);
    if (identityAvatar) return identityAvatar;
  }

  return '';
}
