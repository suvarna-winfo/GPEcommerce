import { Link } from 'react-router-dom';
import { paths } from '@app/paths';
import { GoldRateTicker } from '@features/pricing/GoldRateTicker';
import { ProductCard } from '@features/catalog/components/ProductCard';
import { useProducts } from '@features/catalog/hooks/useProducts';
import { Spinner } from '@components/ui/Spinner';

export default function HomePage() {
  const { data, isLoading } = useProducts({ page: 0, size: 8 });

  return (
    <div className="space-y-10">
      <GoldRateTicker />

      <section className="rounded-2xl bg-gradient-to-br from-ink-900 to-gold-800 px-8 py-16 text-center text-white">
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">Timeless Gold, Modern Craft</h1>
        <p className="mx-auto mt-4 max-w-xl text-gold-100">
          Explore handcrafted jewellery with transparent, live pricing — metal cost, making charges
          and GST, itemised on every piece.
        </p>
        <Link to={paths.products} className="btn-primary mt-8 inline-block px-6 py-3 text-base">
          Shop the Collection
        </Link>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl text-ink-900">Featured Pieces</h2>
          <Link to={paths.products} className="text-sm font-medium text-gold-700 hover:underline">
            View all →
          </Link>
        </div>

        {isLoading ? (
          <Spinner label="Loading featured pieces…" />
        ) : data && data.content.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.content.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-500">No products available yet. Please check back soon.</p>
        )}
      </section>
    </div>
  );
}
