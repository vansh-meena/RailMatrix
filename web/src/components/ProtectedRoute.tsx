import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { TrainFront } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-primary">
        <TrainFront className="h-8 w-8 animate-pulse" aria-hidden />
        <p className="text-sm text-gray-500">Checking your session…</p>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
}
