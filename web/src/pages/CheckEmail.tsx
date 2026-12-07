import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MailCheck, MailWarning, TrainFront } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function CheckEmail() {
  const location = useLocation();
  const email = ((location.state as { email?: string } | null)?.email) ?? '';
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [resendError, setResendError] = useState<string | null>(null);

  const handleResend = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) {
      setResendError('We do not have your email on this screen. Please sign up again or log in to continue.');
      return;
    }
    setResending(true);
    setResendError(null);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setResending(false);
    if (error) {
      setResendError(error.message);
      showToast(error.message);
      return;
    }
    setResent(true);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-12">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 text-primary">
        <MailCheck className="h-7 w-7" aria-hidden />
      </span>
      <h1 className="mt-4 text-2xl font-bold text-primary-dark">Check your email to confirm your account</h1>
      <p className="mt-2 text-center text-sm leading-relaxed text-gray-600">
        We sent a confirmation link to <span className="font-semibold text-primary">{email || 'your email'}</span>.
        Open it on this device to finish activating your account.
      </p>

      {resent && (
        <div className="mt-6 flex w-full items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <MailCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Confirmation email sent again. It may take a minute to arrive.
        </div>
      )}
      {resendError && (
        <div className="mt-6 flex w-full items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <MailWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {resendError}
        </div>
      )}

      <button type="button" onClick={handleResend} disabled={resending} className="btn-secondary mt-6 w-full">
        {resending ? 'Sending…' : 'Resend email'}
      </button>
      <Link
        to="/login"
        className="mt-3 text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        Back to login
      </Link>

      <div className="mt-10 flex items-center gap-2 text-xs text-gray-400">
        <TrainFront className="h-4 w-4" aria-hidden />
        RailMatrix
      </div>
    </div>
  );
}
