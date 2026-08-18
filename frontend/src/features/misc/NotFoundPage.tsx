import { Link } from 'react-router-dom';
import { paths } from '@app/paths';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <p className="font-serif text-6xl font-bold text-gold-400">404</p>
      <h1 className="mt-2 font-serif text-2xl text-ink-900">Page not found</h1>
      <p className="mt-2 text-sm text-ink-500">
        The page you are looking for doesn&apos;t exist or has moved.
      </p>
      <Link to={paths.home} className="btn-primary mt-6 inline-block px-5 py-2.5">
        Back to Home
      </Link>
    </div>
  );
}
