import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Heart,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Award,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ReviewsSection, { StarRow } from './ReviewsSection';
import ProductCard from './ProductCard';
import { formatCurrency, getColorImageStyle, getColorOverlayStyle, POINTS_REWARD, POINTS_THRESHOLD } from '../utils/format';
import { EDITORIAL_EASE, pageTransition } from './MotionPrimitives';

export default function ProductDetailPage() {
  const {
    products,
    selectedProduct,
    wishlist,
    toggleWishlist,
    addToCart,
    goToCheckout,
    navigateTo,
    getProductRating,
  } = useStore();

  const product = selectedProduct || products[0] || null;
  const sizes = Array.isArray(product?.sizes) && product.sizes.length ? product.sizes : ['Standard'];
  const colors = Array.isArray(product?.colors) && product.colors.length
    ? product.colors
    : [{ name: 'Core Black', hex: '#111111' }];
  const highlights = Array.isArray(product?.highlights) ? product.highlights : [];

  const [selectedSize, setSelectedSize] = useState(sizes[0]);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('details');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(
        Array.isArray(product.sizes) && product.sizes.length ? product.sizes[0] : 'Standard'
      );
      setSelectedColorIdx(0);
      setActiveTab('details');
      setAddedFeedback(false);
    }
  }, [product?.id]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="border border-black bg-white p-10">
          <h1 className="text-xl font-extrabold uppercase text-black">Product not found</h1>
          <p className="mt-2 text-xs text-[#525252]">
            This item may have been removed from the catalog.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="btn-primary mt-6"
          >
            Browse All Products
          </button>
        </div>
      </section>
    );
  }

  const isSaved = wishlist.includes(product.id);
  const ratingInfo = getProductRating(product.id);
  const chosenColor = colors[selectedColorIdx]?.name || colors[0]?.name || 'Standard';
  const chosenHex = colors[selectedColorIdx]?.hex || colors[0]?.hex || '';
  const colorImageStyle = getColorImageStyle(chosenHex, selectedColorIdx);
  const colorOverlayStyle = getColorOverlayStyle(chosenHex, selectedColorIdx);
  const earnsPoints = product.price > POINTS_THRESHOLD;

  const handleAddToBag = () => {
    if (product.stock === 0) return;
    addToCart(product, selectedSize, chosenColor, false);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleBuyNow = () => {
    if (product.stock === 0) return;
    addToCart(product, selectedSize, chosenColor, false);
    goToCheckout();
  };

  return (
    <motion.section
      key={product.id}
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12"
    >
      {/* Breadcrumb bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
        <button
          type="button"
          onClick={() => navigateTo('shop', { category: product.category })}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-black transition-opacity hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {product.categoryLabel}</span>
        </button>

        <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.1em] text-[#767677]">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="hover:text-black"
          >
            Home
          </button>
          <span className="mx-2">/</span>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: product.category })}
            className="hover:text-black"
          >
            {product.categoryLabel}
          </button>
          <span className="mx-2">/</span>
          <span className="font-bold text-black">{product.name}</span>
        </nav>
      </div>

      {/* Main split product view */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Studio Image Column */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden border border-[#E5E5E5] bg-[#F2F2F2]">
            <motion.img
              key={`${product.id}-${selectedColorIdx}`}
              initial={{ opacity: 0.85, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              src={product.image}
              alt={`${product.name} - ${chosenColor}`}
              style={colorImageStyle}
              className="aspect-square w-full object-cover transition-all duration-300"
            />
            {colorOverlayStyle && (
              <span
                aria-hidden="true"
                style={colorOverlayStyle}
                className="pointer-events-none absolute inset-0 transition-all duration-300"
              />
            )}
            <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-2 border border-black bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-black">
              <span className="h-3 w-3 border border-black" style={{ backgroundColor: chosenHex }} />
              {chosenColor}
            </span>
            <div className="absolute left-4 top-4 flex flex-col gap-2">
              {product.badge && (
                <span
                  className={`px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                    product.badge === 'Sale'
                      ? 'bg-[#991B1B] text-white'
                      : 'bg-black text-white'
                  }`}
                >
                  {product.badge}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Details & Purchase Column */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#767677]">
              {product.categoryLabel} &middot; {product.gender} &middot; SKU {product.sku}
            </span>
            <span
              className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                product.stock > 8
                  ? 'bg-[#ECFDF5] text-[#166534]'
                  : product.stock > 0
                  ? 'bg-[#FFFBEB] text-[#92400E]'
                  : 'bg-[#FEF2F2] text-[#991B1B]'
              }`}
            >
              {product.stock > 0 ? `${product.stock} In Stock` : 'Out of Stock'}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold uppercase leading-tight tracking-[-0.02em] text-black sm:text-4xl">
            {product.name}
          </h1>

          {/* Rating link */}
          <div className="mt-3 flex items-center gap-2.5">
            <StarRow rating={ratingInfo.avg} size="md" />
            <button
              type="button"
              onClick={() => {
                setActiveTab('reviews');
                document.getElementById('product-tabs-anchor')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-xs font-semibold text-black underline underline-offset-4 hover:opacity-75"
            >
              {ratingInfo.avg > 0 ? `${ratingInfo.avg} / 5` : 'No ratings yet'} ({ratingInfo.count}{' '}
              {ratingInfo.count === 1 ? 'review' : 'reviews'})
            </button>
          </div>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3 border-y border-[#E5E5E5] py-4">
            <span className="text-2xl font-extrabold text-black">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-[#767677] line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
            <span className="ml-auto text-[11px] font-medium text-[#525252]">
              Inclusive of all taxes
            </span>
          </div>

          {/* Loyalty reward note */}
          <div className="mt-4 flex items-start gap-2.5 border border-[#E5E5E5] bg-[#F5F5F5] p-3.5 text-xs">
            <Award className="mt-0.5 h-4 w-4 shrink-0 text-black" />
            <p className="text-[#1A1A1A]">
              {earnsPoints ? (
                <>
                  This purchase qualifies for <strong>+{POINTS_REWARD} loyalty points</strong>{' '}
                  (orders above {formatCurrency(POINTS_THRESHOLD)}). Redeem 1 point = ₹1 off your next order.
                </>
              ) : (
                <>
                  Orders above <strong>{formatCurrency(POINTS_THRESHOLD)}</strong> earn{' '}
                  <strong>+{POINTS_REWARD} loyalty points</strong> redeemable on your next purchase.
                </>
              )}
            </p>
          </div>

          {/* Color selection */}
          <div className="mt-6">
            <p className="label-micro">
              Color: <span className="text-black">{chosenColor}</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {colors.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  className={`flex h-10 w-10 items-center justify-center border transition-colors ${
                    selectedColorIdx === idx
                      ? 'border-2 border-black'
                      : 'border-[#D4D4D4] hover:border-black'
                  }`}
                  aria-label={`Select color ${c.name}`}
                >
                  <span
                    className="h-6 w-6 border border-[#D4D4D4]"
                    style={{ backgroundColor: c.hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Size selection */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="label-micro">Select Size</p>
              <span className="text-[11px] text-[#525252]">{product.fit || 'True to size'}</span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {sizes.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`border py-2.5 text-xs font-bold uppercase transition-colors ${
                      active
                        ? 'border-black bg-black text-white'
                        : 'border-[#D4D4D4] bg-white text-black hover:border-black'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-7 space-y-2.5">
            <div className="flex gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                disabled={product.stock === 0}
                onClick={handleAddToBag}
                className="btn-primary flex-1 py-4"
              >
                <AnimatePresence mode="wait">
                  {addedFeedback ? (
                    <motion.span
                      key="added"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Check className="h-4 w-4" /> Added to Bag
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                    >
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Bag'}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`flex h-12 w-12 shrink-0 items-center justify-center border transition-colors ${
                  isSaved
                    ? 'border-black bg-black text-white'
                    : 'border-black bg-white text-black hover:bg-[#F5F5F5]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock === 0}
              onClick={handleBuyNow}
              className="btn-secondary w-full py-3.5"
            >
              <span>Buy Now &amp; Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Store assurances */}
          <div className="mt-7 space-y-2.5 border-t border-[#E5E5E5] pt-5 text-xs text-[#525252]">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-black" />
              <span>Free standard shipping on orders over ₹1,500</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="h-4 w-4 shrink-0 text-black" />
              <span>30-day complimentary returns &amp; size exchanges</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-black" />
              <span>Pay seamlessly with ATHLEX Wallet, Card, UPI, or COD</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specs & Reviews Tabs */}
      <div id="product-tabs-anchor" className="mt-16 border-t border-[#E5E5E5] pt-8">
        <div className="flex gap-8 border-b border-[#E5E5E5]">
          {[
            { id: 'details', label: 'Specifications & Fit' },
            { id: 'reviews', label: `Customer Reviews (${ratingInfo.count})` },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                  active ? 'text-black' : 'text-[#767677] hover:text-black'
                }`}
              >
                {tab.label}
                {active && (
                  <motion.span
                    layoutId="pdp-tab-underline"
                    transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-black"
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'details' ? (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="grid grid-cols-1 gap-8 py-8 md:grid-cols-2"
            >
              <div>
                <p className="label-micro mb-2">Overview</p>
                <p className="text-sm leading-relaxed text-[#333333]">
                  {product.description}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E5E5E5] pt-5">
                  <div>
                    <p className="label-micro">Material</p>
                    <p className="mt-1 text-xs text-[#333333]">{product.material || 'Performance blend'}</p>
                  </div>
                  <div>
                    <p className="label-micro">Fit Profile</p>
                    <p className="mt-1 text-xs text-[#333333]">{product.fit || 'True to size'}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="label-micro mb-2">Key Highlights</p>
                <ul className="space-y-2.5 text-sm text-[#333333]">
                  {highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-black" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="reviews"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="py-8"
            >
              <ReviewsSection productId={product.id} compact />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="mt-12 border-t border-[#E5E5E5] pt-12">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="label-micro">More in {product.categoryLabel}</p>
              <h2 className="mt-1 text-xl font-extrabold uppercase tracking-tight text-black">
                Related Products
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </motion.section>
  );
}
