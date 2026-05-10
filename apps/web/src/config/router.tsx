import { createBrowserRouter } from 'react-router-dom';
import { LoginPage } from '@/features/auth/components/LoginPage';
import { CallbackPage } from '@/features/auth/components/CallbackPage';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { DashboardPage } from '@/features/dashboard/components/DashboardPage';

export const router: ReturnType<typeof createBrowserRouter> = createBrowserRouter([
  { path: '/', element: <LoginPage /> },
  { path: '/callback', element: <CallbackPage /> },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  { path: '*', element: <LoginPage /> },
]);
