import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Armchair,
  Calendar,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Printer,
  Search,
  Ticket,
  TrainFront,
  Users,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStations } from '@/lib/StationsContext';
import { formatDate, formatMoney, formatTime } from '@/lib/format';
import { Booking, BookingPassenger } from '@/lib/types';

export default function Confirmation() {
  const { id } = useParams<{ id: string }>();
  const { stationName, loading: stationsLoading } = useStations();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [passengers, setPassengers] = useState<BookingPassenger[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      const bookingId = Number(id);
      const { data, error: err } = await supabase
        .from('bookings')
        .select(
          `booking_id, train_id, journey_date, total_passengers, booking_time, status,
           cancelled_at, refund_amount, total_fare, from_station_id, to_station_id, payment_method,
           trains (train_id, train_name, train_type)`
        )
        .eq('booking_id', bookingId)
        .maybeSingle();
      if (cancelled) return;
      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
      if (!data) {
        setError('Booking not found. Please check the link or view it under My bookings.');
        setLoading(false);
        return;
      }
      setBooking(data as unknown as Booking);
      const { data: pax, error: paxErr } = await supabase
        .from('passengers')
        .select('passenger_id, booking_id, passenger_name, age, gender, seat_number')
        .eq('booking_id', bookingId)
        .order('passenger_id');
      if (cancelled) return;
      if (paxErr) {
        setError(paxErr.message);
      } else {
        setPassengers((pax ?? []) as BookingPassenger[]);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-sm text-gray-500">
        <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden />
        Loading your ticket…
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error ?? 'Booking not found.'}
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/my-bookings" className="btn-secondary">
            My bookings
          </Link>
          <Link to="/" className="btn-primary">
            Search again
          </Link>
        </div>
      </div>
    );
  }

  const train = Array.isArray(booking.trains) ? booking.trains[0] : booking.trains;
  const trainName = train?.train_name ?? `Train #${booking.train_id}`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="text-center no-print">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" aria-hidden />
        </span>
        <h1 className="mt-3 text-2xl font-bold text-primary-dark">Booking confirmed</h1>
        <p className="mt-1 text-sm text-gray-600">Your e-ticket is ready. A safe journey to you!</p>
      </div>

      <div className="print-ticket card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
              <TrainFront className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="font-bold text-primary-dark">{trainName}</p>
              <p className="text-xs text-gray-500">{train?.train_type}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Booking ID</p>
            <p className="font-mono font-bold text-primary">#{booking.booking_id}</p>
          </div>
        </div>

        <div className="grid gap-4 py-4 sm:grid-cols-2">
          <Detail icon={MapPin} label="From" value={stationName(booking.from_station_id)} />
          <Detail icon={MapPin} label="To" value={stationName(booking.to_station_id)} />
          <Detail icon={Calendar} label="Journey date" value={formatDate(booking.journey_date)} />
          <Detail icon={CreditCard} label="Payment method" value={booking.payment_method} />
        </div>

        <div className="border-t border-gray-100 pt-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Users className="h-4 w-4" aria-hidden />
            Passengers ({passengers.length})
          </h2>
          <ul className="mt-3 divide-y divide-gray-100">
            {passengers.map((p) => (
              <li key={p.passenger_id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{p.passenger_name}</p>
                  <p className="text-xs text-gray-500">
                    {p.age} yrs · {p.gender}
                  </p>
                </div>
                <span className="badge bg-primary-50 text-primary">
                  <Armchair className="h-3.5 w-3.5" aria-hidden />
                  Seat {p.seat_number ?? '—'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <p className="text-sm text-gray-600">Total paid</p>
          <p className="text-xl font-bold text-primary">{formatMoney(booking.total_fare)}</p>
        </div>
      </div>

      <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => window.print()} className="btn-secondary">
          <Printer className="h-4 w-4" aria-hidden />
          Print ticket
        </button>
        <Link to="/my-bookings" className="btn-primary">
          <Ticket className="h-4 w-4" aria-hidden />
          My bookings
        </Link>
        <Link to="/" className="btn-secondary">
          <Search className="h-4 w-4" aria-hidden />
          Search again
        </Link>
      </div>
    </div>
  );
}

function Detail({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div>
      <p className="flex items-center gap-1 text-xs text-gray-500">
        <Icon className="h-3.5 w-3.5" aria-hidden />
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-gray-900">{value}</p>
    </div>
  );
}
