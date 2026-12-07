import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from './supabase';
import { Station } from './types';

interface StationsContextValue {
  stations: Station[];
  loading: boolean;
  error: string | null;
  stationName: (id: number | null | undefined) => string;
}

const StationsContext = createContext<StationsContextValue | undefined>(undefined);

export function StationsProvider({ children }: { children: ReactNode }) {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from('stations')
        .select('station_id, station_name, city')
        .order('station_name');
      if (cancelled) return;
      if (err) {
        setError(err.message);
      } else {
        setStations((data ?? []) as Station[]);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stationName = (id: number | null | undefined): string => {
    if (id === null || id === undefined) return 'Unknown station';
    const s = stations.find((st) => st.station_id === id);
    return s ? s.station_name : `Station #${id}`;
  };

  return (
    <StationsContext.Provider value={{ stations, loading, error, stationName }}>
      {children}
    </StationsContext.Provider>
  );
}

export function useStations(): StationsContextValue {
  const ctx = useContext(StationsContext);
  if (!ctx) throw new Error('useStations must be used within StationsProvider');
  return ctx;
}
