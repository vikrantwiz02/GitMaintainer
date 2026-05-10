import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

export function CallbackPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    // The BFF already handled the OAuth exchange and set the cookie.
    // This page is only shown if the user somehow lands here directly.
    // Invalidate the auth cache and navigate to dashboard.
    void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    navigate('/dashboard', { replace: true });
  }, [navigate, queryClient]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="text-center space-y-3">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto" />
        <p className="text-sm text-gray-400">Signing you in…</p>
      </div>
    </div>
  );
}
