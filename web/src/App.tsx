import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProtectedRoute from '@/components/ProtectedRoute';
import Home from '@/pages/Home';
import Results from '@/pages/Results';
import Booking from '@/pages/Booking';
import Confirmation from '@/pages/Confirmation';
import MyBookings from '@/pages/MyBookings';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import CheckEmail from '@/pages/CheckEmail';
import EmailConfirmed from '@/pages/EmailConfirmed';
import NotFound from '@/pages/NotFound';
import { AuthProvider } from '@/lib/AuthContext';
import { StationsProvider } from '@/lib/StationsContext';
import { ToastProvider } from '@/lib/ToastContext';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <StationsProvider>
            <ScrollToTop />
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/results" element={<Results />} />
                  <Route
                    path="/book"
                    element={
                      <ProtectedRoute>
                        <Booking />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/:id"
                    element={
                      <ProtectedRoute>
                        <Confirmation />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-bookings"
                    element={
                      <ProtectedRoute>
                        <MyBookings />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/check-email" element={<CheckEmail />} />
                  <Route path="/auth/confirmed" element={<EmailConfirmed />} />
                  <Route path="/home" element={<Navigate to="/" replace />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </StationsProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
