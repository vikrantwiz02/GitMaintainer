import { useQueryClient } from '@tanstack/react-query';

const API_URL = (import.meta.env['VITE_API_URL'] as string | undefined) ?? '';

export function useAuth() {
  const queryClient = useQueryClient();

  function login() {
    window.location.href = `${API_URL}/api/auth/github`;
  }

  async function logout() {
    try {
      await fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' });
    } finally {
      queryClient.clear();
      window.location.href = '/';
    }
  }

  return { login, logout };
}
