import { TrainFront } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-primary-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
              <TrainFront className="h-4 w-4" aria-hidden />
            </span>
            <span className="font-bold text-primary-dark">RailMatrix</span>
          </div>
          <p className="text-center text-xs text-gray-500">
            Demo payment only — no real money is charged. Fares are calculated by the booking system.
          </p>
        </div>
      </div>
    </footer>
  );
}
