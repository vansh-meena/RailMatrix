import { Link } from 'react-router-dom';
import { Compass, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-primary">
        <Compass className="h-8 w-8" aria-hidden />
      </span>
      <h1 className="mt-4 text-3xl font-bold text-primary-dark">Page not found</h1>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">
        The page you are looking for does not exist or has moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <Search className="h-4 w-4" aria-hidden />
        Search trains
      </Link>
    </div>
  );
}
