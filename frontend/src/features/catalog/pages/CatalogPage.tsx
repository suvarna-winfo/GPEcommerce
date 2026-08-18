import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '@features/catalog/components/ProductCard';
import { useProducts } from '@features/catalog/hooks/useProducts';
import { Spinner } from '@components/ui/Spinner';
import { Alert } from '@components/ui/Alert';
import type { Karatage, MetalType } from '@/types/api';

const PAGE_SIZE = 12;

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') ?? '';
  const metalType = (searchParams.get('metalType') as MetalType | null) ?? undefined;
  const karatage = (searchParams.get('karatage') as Karatage | null) ?? undefined;
  const page = Number(searchParams.get('page') ?? '0');

  const { data, isLoading, isError } = useProducts({
    category: category || undefined,
    metalType,
    karatage,
    page,
    size: PAGE_SIZE,
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '0'); // reset paging when filters change
    setSearchParams(next);
  };

  const goToPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-ink-900">Shop Jewellery</h1>

      <div className="flex flex-wrap items-end gap-4 rounded-lg border border-gold-200 bg-white p-4">
        <div>
          <label className="label" htmlFor="category">
            Category
          </label>
          <input
            id="category"
            className="input w-48"
            placeholder="e.g. Ring, Necklace"
            defaultValue={category}
            onBlur={(e) => updateParam('category', e.target.value.trim())}
          />
        </div>
        <div>
          <label className="label" htmlFor="metalType">
            Metal
          </label>
          <select
            id="metalType"
            className="input w-40"
            value={metalType ?? ''}
            onChange={(e) => updateParam('metalType', e.target.value)}
          >
            <option value="">All</option>
            <option value="GOLD">Gold</option>
            <option value="SILVER">Silver</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="karatage">
            Purity
          </label>
          <select
            id="karatage"
            className="input w-40"
            value={karatage ?? ''}
            onChange={(e) => updateParam('karatage', e.target.value)}
          >
            <option value="">All</option>
            <option value="K24">24K</option>
            <option value="K22">22K</option>
            <option value="K18">18K</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <Spinner label="Loading products…" />
      ) : isError ? (
        <Alert tone="error">Unable to load products. Please try again.</Alert>
      ) : data && data.content.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.content.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              className="btn-secondary px-3 py-1.5 text-sm"
              disabled={data.first}
              onClick={() => goToPage(page - 1)}
            >
              ← Prev
            </button>
            <span className="text-sm text-ink-500">
              Page {data.number + 1} of {Math.max(data.totalPages, 1)}
            </span>
            <button
              className="btn-secondary px-3 py-1.5 text-sm"
              disabled={data.last}
              onClick={() => goToPage(page + 1)}
            >
              Next →
            </button>
          </div>
        </>
      ) : (
        <p className="text-sm text-ink-500">No products match your filters.</p>
      )}
    </div>
  );
}
