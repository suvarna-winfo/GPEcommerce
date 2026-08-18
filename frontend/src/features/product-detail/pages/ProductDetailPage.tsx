import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { paths } from '@app/paths';
import { useProductDetails } from '@features/product-detail/hooks/useProductDetails';
import { PriceBreakdownCard } from '@features/product-detail/components/PriceBreakdownCard';
import { useAddToCart } from '@features/cart/hooks/useAddToCart';
import { useAuth } from '@context/AuthContext';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import { Alert } from '@components/ui/Alert';
import { formatWeight, karatageLabel, parseImages } from '@utils/format';
import { handleApiError } from '@utils/handleApiError';

const MAX_QTY = 5;

export default function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data, isLoading, isError } = useProductDetails(productId);
  const addToCart = useAddToCart();

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; msg: string } | null>(null);

  if (isLoading) return <Spinner label="Loading product…" />;
  if (isError || !data) return <Alert tone="error">Unable to load this product.</Alert>;

  const { product, priceBreakdown } = data;
  const images = parseImages(product.images);
  const inStock = product.stockQuantity > 0;

  const handleAddToCart = async () => {
    setFeedback(null);
    if (!isAuthenticated) {
      navigate(`${paths.login}?redirect=${encodeURIComponent(paths.productDetail(product.id))}`);
      return;
    }
    try {
      await addToCart.mutateAsync({ productId: product.id, quantity });
      setFeedback({ tone: 'success', msg: 'Added to cart with a 10-minute price lock.' });
    } catch (err) {
      setFeedback({ tone: 'error', msg: handleApiError(err, 'Could not add to cart.') });
    }
  };

  return (
    <div className="space-y-6">
      <Link to={paths.products} className="text-sm text-gold-700 hover:underline">
        ← Back to shop
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-lg bg-gold-100">
            {images[activeImage] ? (
              <img
                src={images[activeImage]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-serif text-3xl text-gold-400">
                Aurum
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, idx) => (
                <button
                  key={img}
                  onClick={() => setActiveImage(idx)}
                  className={`h-16 w-16 overflow-hidden rounded border ${
                    idx === activeImage ? 'border-gold-500' : 'border-gold-200'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs text-ink-500">
              <span className="rounded bg-gold-100 px-1.5 py-0.5 font-medium text-gold-800">
                {karatageLabel(product.karatage)}
              </span>
              <span>{product.category}</span>
              <span>· SKU {product.sku}</span>
            </div>
            <h1 className="font-serif text-3xl text-ink-900">{product.name}</h1>
            <p className="mt-1 text-sm text-ink-500">
              Gross weight {formatWeight(product.grossWeight)} · Stone weight{' '}
              {formatWeight(product.stoneWeight)}
            </p>
          </div>

          <PriceBreakdownCard breakdown={priceBreakdown} />

          <div className="flex items-center gap-4">
            <label className="label mb-0" htmlFor="qty">
              Quantity
            </label>
            <select
              id="qty"
              className="input w-24"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              disabled={!inStock}
            >
              {Array.from({ length: Math.min(MAX_QTY, Math.max(product.stockQuantity, 1)) }).map(
                (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ),
              )}
            </select>
          </div>

          {feedback && (
            <Alert tone={feedback.tone}>
              {feedback.msg}
              {feedback.tone === 'success' && (
                <>
                  {' '}
                  <Link to={paths.cart} className="font-medium underline">
                    Go to cart
                  </Link>
                </>
              )}
            </Alert>
          )}

          <Button
            onClick={handleAddToCart}
            loading={addToCart.isPending}
            disabled={!inStock}
            className="w-full sm:w-auto"
          >
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </div>
      </div>
    </div>
  );
}
