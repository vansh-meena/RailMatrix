import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Armchair,
  Calendar,
  Download,
  Loader2,
  Search,
  Ticket,
  TrainFront,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStations } from '@/lib/StationsContext';
import { useToast } from '@/lib/ToastContext';
import { daysUntilJourney, formatDate, formatMoney, refundTier } from '@/lib/format';
import { Booking, BookingPassenger } from '@/lib/types';
import { notifyBooking } from '@/lib/notify';

interface BookingWithPax extends Booking {
  passengerList: BookingPassenger[];
}

export default function MyBookings() {
  const { stationName } = useStations();
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingWithPax[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cancelTarget, setCancelTarget] = useState<BookingWithPax | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('bookings')
      .select(
        `booking_id, train_id, journey_date, total_passengers, booking_time, status,
         cancelled_at, refund_amount, total_fare, from_station_id, to_station_id, payment_method,
         trains (train_id, train_name, train_type),
         passengers (passenger_id, booking_id, passenger_name, age, gender, seat_number)`
      )
      .order('booking_time', { ascending: false });
    if (err) {
      setError(err.message);
      setBookings(null);
    } else {
      const rows = (data ?? []) as unknown as (Booking & { passengers?: BookingPassenger[] })[];
      setBookings(
        rows.map((r) => ({
          ...r,
          passengerList: r.passengers ?? [],
        }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    const { data: refund, error: err } = await supabase.rpc('cancel_booking', {
      p_booking_id: cancelTarget.booking_id,
    });
    setCancelling(false);
    if (err) {
      showToast(err.message, 'error');
      return;
    }
    showToast(`Booking #${cancelTarget.booking_id} cancelled. Refund: ${formatMoney(Number(refund))}`, 'success');
    void notifyBooking('cancelled', cancelTarget.booking_id);
    setCancelTarget(null);
    load();
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-sm text-gray-500">
        <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden />
        Loading your bookings…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-primary-dark">My bookings</h1>
      <p className="mt-1 text-sm text-gray-600">All your tickets in one place, newest first.</p>

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Could not load bookings: {error}
        </div>
      )}

      {!error && bookings && bookings.length === 0 && (
        <div className="card mt-6 flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary">
            <Ticket className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-3 font-semibold text-primary-dark">No bookings yet</p>
          <p className="mt-1 text-sm text-gray-500">Search a route and book your first train.</p>
          <Link to="/" className="btn-primary mt-5">
            <Search className="h-4 w-4" aria-hidden />
            Search trains
          </Link>
        </div>
      )}

      <ul className="mt-6 space-y-4">
        {bookings?.map((b) => {
          const active = b.status === 'ACTIVE';
          const train = Array.isArray(b.trains) ? b.trains[0] : b.trains;
          return (
            <li key={b.booking_id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary">
                    <TrainFront className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-bold text-primary-dark">{train?.train_name ?? `Train #${b.train_id}`}</p>
                    <p className="text-xs text-gray-500">
                      Booking #{b.booking_id} · {train?.train_type}
                    </p>
                  </div>
                </div>
                <span className={`badge ${active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                  {b.status}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="h-3.5 w-3.5" aria-hidden />
                    Journey
                  </p>
                  <p className="text-sm font-semibold text-gray-900">{formatDate(b.journey_date)}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-500">Route</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {stationName(b.from_station_id)} → {stationName(b.to_station_id)}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <p className="flex items-center gap-1 text-xs text-gray-500">
                  <Users className="h-3.5 w-3.5" aria-hidden />
                  Passengers ({b.total_passengers})
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {b.passengerList.map((p) => (
                    <span key={p.passenger_id} className="badge bg-primary-50 text-primary">
                      <Armchair className="h-3 w-3" aria-hidden />
                      {p.passenger_name} · Seat {p.seat_number ?? '—'}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                <div>
                  <p className="text-xs text-gray-500">{active ? 'Total fare' : 'Refund'}</p>
                  <p className="text-lg font-bold text-primary">
                    {active ? formatMoney(b.total_fare) : formatMoney(b.refund_amount)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {active && daysUntilJourney(b.journey_date) >= 0 && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <X className="h-4 w-4" aria-hidden />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {cancelTarget && (
        <CancelDialog
          booking={cancelTarget}
          cancelling={cancelling}
          onClose={() => !cancelling && setCancelTarget(null)}
          onConfirm={confirmCancel}
        />
      )}
    </div>
  );
}

function CancelDialog({
  booking,
  cancelling,
  onClose,
  onConfirm,
}: {
  booking: BookingWithPax;
  cancelling: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const daysLeft = daysUntilJourney(booking.journey_date);
  const tier = refundTier(daysLeft);
  const estimatedRefund = Math.round(((booking.total_fare ?? 0) * tier.percent) / 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-dialog-title"
    >
      <div className="card w-full max-w-md p-6">
        <h2 id="cancel-dialog-title" className="text-lg font-bold text-primary-dark">
          Cancel booking #{booking.booking_id}?
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          {formatDate(booking.journey_date)} · {booking.total_passengers} passenger(s). This cannot be undone.
        </p>

        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Estimated refund (for display only)</p>
          <p className="mt-1 text-amber-800">
            {tier.label} → {tier.percent}% of {formatMoney(booking.total_fare)} ≈ <strong>{formatMoney(estimatedRefund)}</strong>
          </p>
          <p className="mt-1 text-xs text-amber-700">
            The exact refund is calculated by the booking system when you confirm.
          </p>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={cancelling} className="btn-secondary">
            Keep ticket
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={cancelling}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:opacity-50"
          >
            {cancelling && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {cancelling ? 'Cancelling…' : 'Yes, cancel booking'}
          </button>
        </div>
      </div>
    </div>
  );
}
