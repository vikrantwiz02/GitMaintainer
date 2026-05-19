import { useQuery } from '@tanstack/react-query';
import type { AuthUser } from '@gitm/types';

const API_URL = (import.meta.env['VITE_API_URL'] as string | undefined) ?? '';

export function useUser() {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async (): Promise<AuthUser | null> => {
      const res = await fetch(`${API_URL}/api/auth/me`, { credentials: 'include' });
      if (!res.ok) return null;
      const data = (await res.json()) as { user: AuthUser | null };
      return data.user;
    },
    staleTime: 10 * 60 * 1000,
    retry: false,
  });
}
