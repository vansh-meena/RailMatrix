import { supabase } from '@/lib/supabase';

export async function notifyBooking(type: 'booked' | 'cancelled', bookingId: number) {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return;
    await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type, bookingId }),
    });
  } catch {
    // email is best-effort and must never block a booking
  }
}