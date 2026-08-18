import { Link } from 'react-router-dom';
import { paths } from '@app/paths';
import { formatWeight, karatageLabel, parseImages } from '@utils/format';
import type { Product } from '@/types/api';

export function ProductCard({ product }: { product: Product }) {
  const images = parseImages(product.images);
  const cover = images[0];

  return (
    <Link
      to={paths.productDetail(product.id)}
      className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-md"
    >
      <div className="aspect-square overflow-hidden bg-gold-100">
        {cover ? (
          <img
            src={cover}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gold-400">
            <span className="font-serif text-lg">Aurum</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-center gap-2 text-xs text-ink-500">
          <span className="rounded bg-gold-100 px-1.5 py-0.5 font-medium text-gold-800">
            {karatageLabel(product.karatage)}
          </span>
          <span>{product.category}</span>
        </div>
        <h3 className="line-clamp-2 text-sm font-medium text-ink-900">{product.name}</h3>
        <p className="text-xs text-ink-500">{formatWeight(product.grossWeight)}</p>
        <div className="mt-auto pt-2">
          {product.stockQuantity > 0 ? (
            <span className="text-xs font-medium text-green-700">In stock</span>
          ) : (
            <span className="text-xs font-medium text-red-600">Out of stock</span>
          )}
        </div>
      </div>
    </Link>
  );
}
