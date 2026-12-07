import { useNavigate } from 'react-router-dom';
import { LogIn, LogOut, Ticket, TrainFront, UserPlus } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Header() {
  const { user, fullName, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-primary-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="RailMatrix home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
            <TrainFront className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg font-bold tracking-tight text-primary-dark">RailMatrix</span>
        </button>

        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => navigate('/my-bookings')}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Ticket className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">My bookings</span>
              </button>
              <div className="mx-1 hidden h-6 w-px bg-primary-100 sm:block" aria-hidden />
              <div className="flex items-center gap-2 rounded-full bg-primary-50 py-1 pl-1 pr-3">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white"
                  aria-hidden
                >
                  {getInitials(fullName)}
                </span>
                <span className="hidden max-w-[120px] truncate text-sm font-medium text-primary-dark md:inline">
                  {fullName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  signOut();
                  navigate('/');
                }}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <LogOut className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <LogIn className="h-4 w-4" aria-hidden />
                Login
              </button>
              <button type="button" onClick={() => navigate('/signup')} className="btn-primary !px-4 !py-2">
                <UserPlus className="h-4 w-4" aria-hidden />
                Sign up
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
