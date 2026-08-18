import { Outlet } from 'react-router-dom';
import { Navbar } from '@components/layout/Navbar';

export function Layout() {
  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-gold-200 bg-white py-6 text-center text-xs text-ink-500">
        <p>Aurum — Fine Gold &amp; Jewellery. Prices inclusive of GST where applicable.</p>
        <p className="mt-1">© {new Date().getFullYear()} Aurum. For demonstration purposes.</p>
      </footer>
    </div>
  );
}
