import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck, TrainFront } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function EmailConfirmed() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-12">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
        <MailCheck className="h-7 w-7" aria-hidden />
      </span>
      <h1 className="mt-4 text-2xl font-bold text-primary-dark">Email confirmed, you can log in now</h1>
      <p className="mt-2 text-center text-sm leading-relaxed text-gray-600">
        Your account is active. Use your email and password to sign in and start booking.
      </p>
      <button type="button" onClick={() => navigate('/login')} className="btn-primary mt-6 w-full">
        Go to login
      </button>
      <div className="mt-10 flex items-center gap-2 text-xs text-gray-400">
        <TrainFront className="h-4 w-4" aria-hidden />
        RailMatrix
      </div>
      <Link to="/" className="sr-only">
        Home
      </Link>
    </div>
  );
}
