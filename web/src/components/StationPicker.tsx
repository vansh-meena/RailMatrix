import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { Station } from '@/lib/types';

interface Props {
  label: string;
  stations: Station[];
  selected: Station | null;
  onSelect: (s: Station | null) => void;
  error?: string;
  id: string;
}

export default function StationPicker({ label, stations, selected, onSelect, error, id }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const matches = query.trim()
    ? stations.filter((s) => {
        const q = query.trim().toLowerCase();
        return s.station_name.toLowerCase().includes(q) || s.city.toLowerCase().includes(q);
      })
    : stations;

  const choose = (s: Station) => {
    onSelect(s);
    setQuery('');
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setOpen(true);
        e.preventDefault();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, matches.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (matches[highlighted]) choose(matches[highlighted]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {selected ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary-50 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-primary-dark">{selected.station_name}</p>
              <p className="truncate text-xs text-gray-500">{selected.city}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="rounded p-1 text-gray-400 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={`Clear ${label} selection`}
          >
            ×
          </button>
        </div>
      ) : (
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
          <input
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-listbox`}
            aria-autocomplete="list"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setHighlighted(0);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Type to search stations…"
            className={`input-field pl-9 ${error ? 'border-red-400' : ''}`}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : `${id}-listbox`}
          />
          {open && (
            <ul
              id={`${id}-listbox`}
              ref={listRef}
              role="listbox"
              className="absolute z-30 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-gray-200 bg-white py-1 shadow-hover"
            >
              {matches.length === 0 && (
                <li className="px-4 py-3 text-sm text-gray-500">No matching station. Please check the spelling.</li>
              )}
              {matches.map((s, i) => (
                <li key={s.station_id} role="option" aria-selected={i === highlighted}>
                  <button
                    type="button"
                    onMouseEnter={() => setHighlighted(i)}
                    onClick={() => choose(s)}
                    className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm ${
                      i === highlighted ? 'bg-primary-50 text-primary-dark' : ''
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" aria-hidden />
                    <span className="font-medium">{s.station_name}</span>
                    <span className="ml-auto text-xs text-gray-400">{s.city}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
