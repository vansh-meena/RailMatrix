import { FormEvent, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Calendar, Clock, Minus, Plus, TrainFront, Users } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useStations } from '@/lib/StationsContext';
import { supabase } from '@/lib/supabase';
import { formatDate, formatMoney, formatTime } from '@/lib/format';
import { Passenger, PaymentMethod, SearchTrainRow } from '@/lib/types';
import { notifyBooking } from '@/lib/notify';

const GENDERS: Passenger['gender'][] = ['Male', 'Female', 'Other'];

interface PassengerRow extends Passenger {
  key: number;
}

interface LocationState {
  train: SearchTrainRow;
  fromStationId: number;
  toStationId: number;
  date: string;
}

export default function Booking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { stationName } = useStations();

  const state = (location.state ?? null) as LocationState | null;
  const train = state?.train;
  const fromStationId = state?.fromStationId;
  const toStationId = state?.toStationId;
  const date = state?.date ?? '';

  const maxPassengers = train ? Math.min(6, Math.max(0, train.available_seats)) : 0;
  const [count, setCount] = useState(1);
  const [rows, setRows] = useState<PassengerRow[]>([
    { key: 0, passenger_name: '', age: NaN, gender: 'Male' },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'details' | 'payment'>('details');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [paying, setPaying] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const passengers: Passenger[] = useMemo(
    () =>
      rows.slice(0, count).map((r) => ({
        passenger_name: r.passenger_name.trim(),
        age: r.age,
        gender: r.gender,
      })),
    [rows, count]
  );

  if (!train || !fromStationId || !toStationId || !date) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-lg font-semibold text-primary-dark">No train selected</p>
        <p className="mt-2 text-sm text-gray-600">Please search for a train and pick one from the results.</p>
        <button type="button" onClick={() => navigate('/')} className="btn-primary mt-6">
          Search trains
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  const setCount2 = (n: number) => {
    const clamped = Math.max(1, Math.min(maxPassengers, n));
    setCount(clamped);
    setRows((rs) => {
      const next = [...rs];
      while (next.length < clamped) next.push({ key: Date.now() + next.length, passenger_name: '', age: NaN, gender: 'Male' });
      return next.slice(0, clamped);
    });
  };

  const updateRow = (key: number, patch: Partial<PassengerRow>) => {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  const validateDetails = (): boolean => {
    const errs: Record<string, string> = {};
    passengers.forEach((p, i) => {
      if (!p.passenger_name) errs[`name-${i}`] = 'Name is required.';
      if (Number.isNaN(p.age) || p.age < 0 || p.age > 120) errs[`age-${i}`] = 'Age must be between 0 and 120.';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleDetailsSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBookingError(null);
    if (validateDetails()) setStep('payment');
  };

  const handlePay = async () => {
    setPaying(true);
    setBookingError(null);
    // Simulated payment processing — no real payment data is collected or stored.
    await new Promise((r) => setTimeout(r, 1500));
    const { data, error } = await supabase.rpc('book_ticket', {
      p_train_id: train.train_id,
      p_from_station: fromStationId,
      p_to_station: toStationId,
      p_journey_date: date,
      p_passengers: passengers.map((p) => ({
        name: p.passenger_name,
        age: p.age,
        gender: p.gender,
      })),
      p_payment_method: paymentMethod,
    });
    setPaying(false);
    if (error) {
      setBookingError(error.message);
      return;
    }
    void notifyBooking('booked', data as number);
    navigate(`/booking/${data}`, { replace: true });
  };

  const total = train.fare_per_pax * count;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-primary-dark">Review and pay</h1>

      {bookingError && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {bookingError}
        </div>
      )}

      <div className="card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-primary-dark">{train.train_name}</h2>
              <span className="badge bg-primary-100 text-primary">{train.train_type}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">Train #{train.train_id}</p>
          </div>
          <span className="badge bg-emerald-100 text-emerald-700">{train.available_seats} seats left</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <SummaryCell icon={TrainFront} label="Route" value={`${stationName(fromStationId)} → ${stationName(toStationId)}`} />
          <SummaryCell icon={Calendar} label="Date" value={formatDate(date)} />
          <SummaryCell icon={Clock} label="Departure" value={formatTime(train.dep_time)} />
          <SummaryCell icon={Clock} label="Arrival" value={formatTime(train.arr_time)} />
        </div>
      </div>

      {step === 'details' && (
        <form onSubmit={handleDetailsSubmit} noValidate className="mt-6 space-y-5">
          <div className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-semibold text-primary-dark">
                <Users className="h-4 w-4" aria-hidden />
                Passengers
              </h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCount2(count - 1)}
                  disabled={count <= 1}
                  aria-label="Remove a passenger"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden />
                </button>
                <span className="w-6 text-center font-bold text-primary-dark" aria-live="polite">
                  {count}
                </span>
                <button
                  type="button"
                  onClick={() => setCount2(count + 1)}
                  disabled={count >= maxPassengers}
                  aria-label="Add a passenger"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
            {maxPassengers === 0 && (
              <p className="mt-2 text-sm text-red-600">This train is full. Please pick another train or date.</p>
            )}

            <div className="mt-4 space-y-4">
              {rows.slice(0, count).map((r, i) => (
                <div key={r.key} className="rounded-xl border border-gray-200 p-4">
                  <p className="text-sm font-semibold text-gray-700">Passenger {i + 1}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
                    <div>
                      <label htmlFor={`p-name-${i}`} className="mb-1 block text-xs font-medium text-gray-600">
                        Full name
                      </label>
                      <input
                        id={`p-name-${i}`}
                        type="text"
                        autoComplete="off"
                        value={r.passenger_name}
                        onChange={(e) => updateRow(r.key, { passenger_name: e.target.value })}
                        className={`input-field ${errors[`name-${i}`] ? 'border-red-400' : ''}`}
                        aria-invalid={!!errors[`name-${i}`]}
                        aria-describedby={errors[`name-${i}`] ? `p-name-err-${i}` : undefined}
                      />
                      {errors[`name-${i}`] && (
                        <p id={`p-name-err-${i}`} className="mt-1 text-xs text-red-600">
                          {errors[`name-${i}`]}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor={`p-age-${i}`} className="mb-1 block text-xs font-medium text-gray-600">
                        Age
                      </label>
                      <input
                        id={`p-age-${i}`}
                        type="number"
                        min={0}
                        max={120}
                        value={Number.isNaN(r.age) ? '' : r.age}
                        onChange={(e) => updateRow(r.key, { age: e.target.value === '' ? NaN : Number(e.target.value) })}
                        className={`input-field ${errors[`age-${i}`] ? 'border-red-400' : ''}`}
                        aria-invalid={!!errors[`age-${i}`]}
                        aria-describedby={errors[`age-${i}`] ? `p-age-err-${i}` : undefined}
                      />
                      {errors[`age-${i}`] && (
                        <p id={`p-age-err-${i}`} className="mt-1 text-xs text-red-600">
                          {errors[`age-${i}`]}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor={`p-gender-${i}`} className="mb-1 block text-xs font-medium text-gray-600">
                        Gender
                      </label>
                      <select
                        id={`p-gender-${i}`}
                        value={r.gender}
                        onChange={(e) => updateRow(r.key, { gender: e.target.value as Passenger['gender'] })}
                        className="input-field"
                      >
                        {GENDERS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-sm text-gray-600">
              Total:{' '}
              <span className="text-lg font-bold text-primary">
                {formatMoney(train.fare_per_pax)} × {count}
              </span>
            </p>
            <button type="submit" disabled={maxPassengers === 0} className="btn-primary">
              Continue to payment
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </form>
      )}

      {step === 'payment' && (
        <div className="card mt-6 p-5 sm:p-6">
          <h3 className="font-semibold text-primary-dark">Payment</h3>
          <p className="mt-1 flex items-center gap-2 text-sm text-amber-700">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
            Demo payment — no real money is charged.
          </p>
          <fieldset className="mt-4">
            <legend className="text-sm font-medium text-gray-700">Choose a payment method</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {(['UPI', 'Card', 'Net Banking'] as PaymentMethod[]).map((m) => (
                <label
                  key={m}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm transition-colors ${
                    paymentMethod === m ? 'border-primary bg-primary-50 text-primary-dark' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={m}
                    checked={paymentMethod === m}
                    onChange={() => setPaymentMethod(m)}
                    className="h-4 w-4 accent-[#483478]"
                  />
                  {m}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-600">
              Total to pay: <span className="text-lg font-bold text-primary">{formatMoney(total)}</span>
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setStep('details')} disabled={paying} className="btn-secondary">
                Back
              </button>
              <button type="button" onClick={handlePay} disabled={paying} className="btn-primary min-w-[140px]">
                {paying ? 'Processing…' : 'Pay now'}
              </button>
            </div>
          </div>
          {paying && (
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <span className="h-2 w-2 animate-ping rounded-full bg-primary" aria-hidden />
              Simulating payment, please wait…
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SummaryCell({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof TrainFront;
  label: string;
  value: string;
}) {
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
