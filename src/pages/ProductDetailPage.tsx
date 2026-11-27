import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ResilientImage } from '../components/ResilientImage';
import { MotionButton } from '../components/ui/MotionButton';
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="h-5 w-36 skeleton-shimmer rounded-lg mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 aspect-[4/3] skeleton-shimmer rounded-2xl" />
          <div className="lg:col-span-5 bg-white border border-indigo-100 rounded-2xl p-8 space-y-5 shadow-[0_10px_30px_-14px_rgba(49,46,129,0.16)]">
            <div className="h-4 w-44 skeleton-shimmer rounded" />
            <div className="h-8 w-3/4 skeleton-shimmer rounded" />
            <div className="h-6 w-28 skeleton-shimmer rounded" />
            <div className="h-24 w-full skeleton-shimmer rounded-xl" />
            <div className="h-12 w-full skeleton-shimmer rounded-xl" />
          </div>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#141229]">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-[#52506B]">
          The product you requested does not exist or may have been archived.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#3730A3] to-[#6D28D9] hover:brightness-105 rounded-xl shadow-[0_8px_20px_-6px_rgba(79,70,229,0.55)] transition-all"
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
          className="inline-flex items-center gap-2 text-sm font-medium text-[#52506B] hover:text-[#4338CA] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Collection</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 bg-[#EEECF9] border border-indigo-100 rounded-2xl overflow-hidden shadow-[0_18px_40px_-18px_rgba(49,46,129,0.22)]"
        >
          <div className="aspect-[4/3] w-full overflow-hidden">
            <ResilientImage
              src={product.image}
              alt={product.imageAlt}
              fallbackTitle={product.title}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 bg-white border border-indigo-100 rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_14px_34px_-16px_rgba(49,46,129,0.18)]"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52506B]">
              <span className="uppercase tracking-wider font-semibold text-[#4338CA]">
                {product.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.origin}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#141229] leading-tight">
              {product.title}
            </h1>

            <div className="flex items-baseline justify-between gap-4 pt-1">
              <span className="font-mono tabular-nums text-2xl font-semibold text-[#141229]">
                {formatINR(product.priceInr)}
              </span>
              <span className="text-xs font-semibold text-[#EA580C]">
                {product.availability} · Ships in 48 hrs
              </span>
            </div>

            <p className="text-sm sm:text-[15px] text-[#52506B] leading-relaxed pt-3 border-t border-indigo-100/80">
              {product.fullDescription}
            </p>

            <dl className="pt-4 border-t border-indigo-100/80 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs">
              {product.specs.map((spec) => (
                <div key={spec.label} className="bg-[#F7F6FC] rounded-xl p-2.5">
                  <dt className="text-[#52506B]">{spec.label}</dt>
                  <dd className="font-semibold text-[#141229] mt-0.5">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="pt-5 border-t border-indigo-100 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-indigo-200/80 rounded-xl bg-[#F7F6FC]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-[#52506B] hover:text-[#141229] cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <motion.span
                  key={quantity}
                  initial={{ scale: 0.8, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className="px-3 font-mono tabular-nums text-sm font-semibold text-[#141229] min-w-[2.25rem] text-center"
                >
                  {quantity}
                </motion.span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#52506B] hover:text-[#141229] cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <MotionButton
                type="button"
                onClick={handleAdd}
                className="flex-1 px-5 py-3 text-sm"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>
                      Add to Cart · {formatINR(product.priceInr * quantity)}
                    </span>
                  </>
                )}
              </MotionButton>
            </div>

            <MotionButton
              type="button"
              variant="accent"
              onClick={() => onBuyNow(product, quantity)}
              className="w-full py-2.5 text-sm"
            >
              Buy Now with Stripe Checkout
            </MotionButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
