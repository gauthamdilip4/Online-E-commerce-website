import { ArrowLeft, Check, Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ResilientImage } from '../components/ResilientImage';
import { formatINR } from '../data/productImages';
import { Product } from '../types/ecommerce';

interface ProductDetailPageProps {
  products: Product[];
  isLoadingProducts: boolean;
  fetchProductById: (id: string) => Promise<Product | null>;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
}

export function ProductDetailPage({
  products,
  isLoadingProducts,
  fetchProductById,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const cachedProduct = products.find((item) => item.id === id) ?? null;
  const [product, setProduct] = useState<Product | null>(cachedProduct);
  const [isFetchingDoc, setIsFetchingDoc] = useState<boolean>(
    !cachedProduct && Boolean(id)
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (!id) {
      setProduct(null);
      setIsFetchingDoc(false);
      return;
    }

    const fromCache = products.find((item) => item.id === id) ?? null;
    if (fromCache) {
      setProduct(fromCache);
      setIsFetchingDoc(false);
      return;
    }

    if (isLoadingProducts) {
      setIsFetchingDoc(true);
      return;
    }

    let isActive = true;
    setIsFetchingDoc(true);
    fetchProductById(id)
      .then((found) => {
        if (isActive) {
          setProduct(found);
        }
      })
      .catch(() => {
        if (isActive) {
          setProduct(null);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsFetchingDoc(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [id, products, isLoadingProducts, fetchProductById]);

  if (isFetchingDoc) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-pulse">
        <div className="h-5 w-36 bg-stone-200 rounded mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 aspect-[4/3] bg-stone-200 rounded-2xl" />
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-8 space-y-5">
            <div className="h-4 w-44 bg-stone-200 rounded" />
            <div className="h-8 w-3/4 bg-stone-200 rounded" />
            <div className="h-6 w-28 bg-stone-200 rounded" />
            <div className="h-24 w-full bg-stone-100 rounded" />
            <div className="h-12 w-full bg-stone-200 rounded-lg" />
          </div>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#111113]">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          The product you requested does not exist or may have been archived.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Collection</span>
        </Link>
      </section>
    );
  }

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#111113] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Collection</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 bg-stone-100 border border-stone-200/80 rounded-2xl overflow-hidden">
          <div className="aspect-[4/3] w-full overflow-hidden">
            <ResilientImage
              src={product.image}
              alt={product.imageAlt}
              fallbackTitle={product.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-stone-200/80 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <span className="uppercase tracking-wider font-medium text-stone-700">
                {product.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.origin}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#111113] leading-tight">
              {product.title}
            </h1>

            <div className="flex items-baseline justify-between gap-4 pt-1">
              <span className="font-mono tabular-nums text-2xl font-medium text-[#111113]">
                {formatINR(product.priceInr)}
              </span>
              <span className="text-xs font-medium text-[#254E4B]">
                {product.availability} · Ships in 48 hrs
              </span>
            </div>

            <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed pt-3 border-t border-stone-100">
              {product.fullDescription}
            </p>

            <dl className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs">
              {product.specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="text-stone-500">{spec.label}</dt>
                  <dd className="font-medium text-[#111113] mt-0.5">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="pt-5 border-t border-stone-200 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-stone-200 rounded-lg bg-stone-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-stone-700 hover:text-[#111113] cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="px-3 font-mono tabular-nums text-sm font-medium text-[#111113] min-w-[2.25rem] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-stone-700 hover:text-[#111113] cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span>
                    Add to Cart · {formatINR(product.priceInr * quantity)}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onBuyNow(product, quantity)}
              className="w-full py-2.5 text-sm font-medium text-[#111113] bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
            >
              Buy Now with Stripe Checkout
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
