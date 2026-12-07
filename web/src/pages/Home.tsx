import { FormEvent, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeftRight, Calendar, Loader2, Search, Ticket, TrainFront } from 'lucide-react';
import StationPicker from '@/components/StationPicker';
import { useStations } from '@/lib/StationsContext';
import { istToday } from '@/lib/format';
import { Station } from '@/lib/types';

export default function Home() {
  const navigate = useNavigate();
  const { stations, loading, error } = useStations();
  const today = istToday();
  const maxDate = useMemo(() => {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 120);
    return d.toISOString().slice(0, 10);
  }, [today]);

  const [from, setFrom] = useState<Station | null>(null);
  const [to, setTo] = useState<Station | null>(null);
  const [date, setDate] = useState(today);
  const [errors, setErrors] = useState<{ from?: string; to?: string; date?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const swap = () => {
    setFrom(to);
    setTo(from);
    setErrors((e) => ({ ...e, from: undefined, to: undefined }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!from) errs.from = 'Please pick a departure station from the list.';
    if (!to) errs.to = 'Please pick an arrival station from the list.';
    if (from && to && from.station_id === to.station_id) {
      errs.to = 'Departure and arrival stations must be different.';
    }
    if (!date) errs.date = 'Please choose a journey date.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    navigate(
      `/results?from=${from!.station_id}&to=${to!.station_id}&date=${date}`
    );
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-primary-dark">
        <div
          className="absolute inset-0 opacity-20"
          aria-hidden
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, rgba(155,89,182,0.5) 0, transparent 40%), radial-gradient(circle at 80% 70%, rgba(72,52,120,0.8) 0, transparent 50%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <span className="badge bg-white/10 text-primary-200">
              <TrainFront className="h-3.5 w-3.5" aria-hidden />
              India&apos;s smarter train booking
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-white sm:text-5xl">
              Book train tickets in a few taps
            </h1>
            <p className="mt-4 text-base leading-relaxed text-primary-200 sm:text-lg">
              Search live availability across the network, pick your seats, and get instant confirmation — all in one
              place.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-primary-100">
              <li className="flex items-center gap-2">
                <Ticket className="h-4 w-4" aria-hidden /> Instant e-tickets with seat numbers
              </li>
              <li className="flex items-center gap-2">
                <Calendar className="h-4 w-4" aria-hidden /> Book up to 120 days ahead
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-8 max-w-3xl px-4 sm:px-6">
        <div className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-primary-dark">Find your train</h2>
          {error && (
            <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              Could not load the station list: {error}
            </div>
          )}
          {loading ? (
            <div className="mt-6 flex items-center justify-center gap-2 py-8 text-sm text-gray-500">
              <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden />
              Loading stations…
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
                <StationPicker
                  id="from-station"
                  label="From"
                  stations={stations}
                  selected={from}
                  onSelect={setFrom}
                  error={errors.from}
                />
                <button
                  type="button"
                  onClick={swap}
                  aria-label="Swap departure and arrival stations"
                  className="mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-full border border-primary/30 bg-white text-primary transition-transform hover:rotate-180 hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:mb-0.5"
                >
                  <ArrowLeftRight className="h-4 w-4" aria-hidden />
                </button>
                <StationPicker
                  id="to-station"
                  label="To"
                  stations={stations}
                  selected={to}
                  onSelect={setTo}
                  error={errors.to}
                />
              </div>

              <div>
                <label htmlFor="journey-date" className="mb-1 block text-sm font-medium text-gray-700">
                  Journey date
                </label>
                <input
                  id="journey-date"
                  type="date"
                  min={today}
                  max={maxDate}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setErrors((er) => ({ ...er, date: undefined }));
                  }}
                  className={`input-field ${errors.date ? 'border-red-400' : ''}`}
                  aria-invalid={!!errors.date}
                  aria-describedby={errors.date ? 'journey-date-error' : undefined}
                />
                {errors.date && (
                  <p id="journey-date-error" className="mt-1 text-xs text-red-600">
                    {errors.date}
                  </p>
                )}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto sm:px-10">
                <Search className="h-4 w-4" aria-hidden />
                Search trains
              </button>
            </form>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Search, title: 'Search live availability', text: 'Real-time seat counts straight from the reservation system.' },
            { icon: Ticket, title: 'Instant confirmation', text: 'Seat numbers are assigned as soon as you pay.' },
            { icon: ArrowLeftRight, title: 'Easy cancellations', text: 'Cancel in a tap and see your refund up front.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-3 font-semibold text-primary-dark">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
