import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeftRight, Armchair, Clock, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStations } from '@/lib/StationsContext';
import { durationMinutes, formatDate, formatDuration, formatMoney, formatTime } from '@/lib/format';
import { SearchTrainRow } from '@/lib/types';

function seatColor(seats: number): string {
  if (seats === 0) return 'bg-red-100 text-red-700';
  if (seats <= 10) return 'bg-amber-100 text-amber-800';
  return 'bg-emerald-100 text-emerald-700';
}

function SkeletonCard() {
  return (
    <div className="card animate-pulse p-5">
      <div className="flex items-center justify-between">
        <div className="h-5 w-40 rounded bg-gray-200" />
        <div className="h-6 w-16 rounded-full bg-gray-200" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="h-8 rounded bg-gray-200" />
        <div className="h-8 rounded bg-gray-200" />
        <div className="h-8 rounded bg-gray-200" />
      </div>
      <div className="mt-4 h-10 rounded bg-gray-200" />
    </div>
  );
}

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { stationName } = useStations();
  const params = new URLSearchParams(location.search);
  const fromId = Number(params.get('from'));
  const toId = Number(params.get('to'));
  const date = params.get('date') ?? '';

  const [trains, setTrains] = useState<SearchTrainRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      setTrains(null);
      const { data, error: err } = await supabase.rpc('search_trains', {
        p_from: fromId,
        p_to: toId,
        p_date: date,
      });
      if (cancelled) return;
      if (err) {
        setError(err.message);
      } else {
        setTrains((data ?? []) as SearchTrainRow[]);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [fromId, toId, date]);

  const fromName = stationName(fromId);
  const toName = stationName(toId);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark">Available trains</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
            <span className="font-medium text-gray-800">{fromName}</span>
            <ArrowLeftRight className="h-3.5 w-3.5 text-gray-400" aria-hidden />
            <span className="font-medium text-gray-800">{toName}</span>
            <span aria-hidden>·</span>
            <span>{formatDate(date)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="btn-secondary !px-4 !py-2 text-xs"
        >
          Change search
        </button>
      </div>

      {loading && (
        <div className="mt-6 space-y-4" aria-label="Loading trains">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {error && (
        <div role="alert" className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Could not search trains: {error}
        </div>
      )}

      {!loading && !error && trains && trains.length === 0 && (
        <div className="card mt-6 flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary">
            <AlertCircle className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-3 font-semibold text-primary-dark">No trains found for this route and date</p>
          <p className="mt-1 text-sm text-gray-500">Try a different date or another pair of stations.</p>
          <button type="button" onClick={() => navigate('/')} className="btn-secondary mt-5">
            Search again
          </button>
        </div>
      )}

      {!loading && !error && trains && trains.length > 0 && (
        <ul className="mt-6 space-y-4">
          {trains.map((t) => {
            const full = t.available_seats === 0;
            return (
              <li key={t.train_id} className="card p-5 transition-shadow hover:shadow-hover">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-bold text-primary-dark">{t.train_name}</h2>
                      <span className="badge bg-primary-100 text-primary">{t.train_type}</span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Train #{t.train_id}</p>
                  </div>
                  <span className={`badge ${seatColor(t.available_seats)}`}>
                    <Armchair className="h-3.5 w-3.5" aria-hidden />
                    {t.available_seats === 0 ? 'No seats' : `${t.available_seats} seats available`}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-gray-500">Departs</p>
                    <p className="text-lg font-bold text-gray-900">{formatTime(t.dep_time)}</p>
                    <p className="text-xs text-gray-500">{fromName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Arrives</p>
                    <p className="text-lg font-bold text-gray-900">{formatTime(t.arr_time)}</p>
                    <p className="text-xs text-gray-500">{toName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Duration</p>
                    <p className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                      <Clock className="h-3.5 w-3.5 text-gray-400" aria-hidden />
                      {formatDuration(durationMinutes(t.dep_time, t.arr_time))}
                    </p>
                    <p className="text-xs text-gray-500">{t.total_km} km</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Fare per passenger</p>
                    <p className="text-lg font-bold text-primary">{formatMoney(t.fare_per_pax)}</p>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={full}
                    onClick={() =>
                      navigate('/book', {
                        state: { train: t, fromStationId: fromId, toStationId: toId, date },
                      })
                    }
                    className={full ? 'btn-primary cursor-not-allowed' : 'btn-primary'}
                    aria-disabled={full}
                  >
                    {full ? 'Full' : 'Book'}
                    {!full && <ArrowRight className="h-4 w-4" aria-hidden />}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
