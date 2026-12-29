import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Star, Check, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, getColorImageStyle, getColorOverlayStyle } from '../utils/format';
import { cardItemVariants, EDITORIAL_EASE } from './MotionPrimitives';

export default function ProductCard({ product }) {
  const {
    wishlist,
    toggleWishlist,
    addToCart,
    setSelectedProductId,
    getProductRating,
  } = useStore();

  const [quickAddedSize, setQuickAddedSize] = useState(null);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const isSaved = wishlist.includes(product.id);
  const { avg, count } = getProductRating(product.id);
  const chosenColor = product.colors[selectedColorIdx]?.name || 'Standard';
  const chosenHex = product.colors[selectedColorIdx]?.hex || '';
  const colorImageStyle = getColorImageStyle(chosenHex, selectedColorIdx);
  const colorOverlayStyle = getColorOverlayStyle(chosenHex, selectedColorIdx);

  const handleQuickAdd = (e, size) => {
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart(product, size, chosenColor, false);
    setQuickAddedSize(size);
    setTimeout(() => setQuickAddedSize(null), 1100);
  };

  return (
    <motion.article
      layout
      variants={cardItemVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#CFD1D4] bg-white transition-colors duration-200 hover:border-[#18191B]"
    >
      {/* Image area */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setSelectedProductId(product.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedProductId(product.id);
          }
        }}
        className="relative aspect-square w-full cursor-pointer overflow-hidden bg-[#F2F2F2]"
      >
        <img
          src={product.image}
          alt={`${product.name} - ${chosenColor}`}
          loading="lazy"
          style={colorImageStyle}
          className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
        {colorOverlayStyle && (
          <span
            aria-hidden="true"
            style={colorOverlayStyle}
            className="pointer-events-none absolute inset-0 transition-all duration-300"
          />
        )}
        {selectedColorIdx > 0 && (
          <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 border border-[#D4D4D4] bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-black">
            <span className="h-2.5 w-2.5 border border-black" style={{ backgroundColor: chosenHex }} />
            {chosenColor}
          </span>
        )}

        {/* Flat semantic badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.badge && (
            <span
              className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                product.badge === 'Sale'
                  ? 'bg-[#991B1B] text-white'
                  : product.badge === 'New'
                  ? 'bg-black text-white'
                  : 'bg-white text-black border border-[#D4D4D4]'
              }`}
            >
              {product.badge}
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-[#1A1A1A] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
              Sold Out
            </span>
          )}
          {product.stock > 0 && product.stock <= 8 && (
            <span className="bg-[#FFFBEB] border border-[#D97706] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#92400E]">
              Low Stock
            </span>
          )}
        </div>

        {/* Wishlist toggle with crisp pop */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.8 }}
          animate={isSaved ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id, product.name);
          }}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center border transition-colors ${
            isSaved
              ? 'border-black bg-black text-white'
              : 'border-[#E5E5E5] bg-white text-black hover:border-black'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </motion.button>

        {/* Quick add size strip on hover */}
        {product.stock > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full border-t border-[#E5E5E5] bg-white p-2.5 opacity-0 transition-all duration-200 ease-editorial group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 hidden sm:block">
            <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#525252]">
              Quick Add Size
            </p>
            <div className="flex flex-wrap gap-1">
              {product.sizes.slice(0, 5).map((sz) => {
                const added = quickAddedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={(e) => handleQuickAdd(e, sz)}
                    className={`flex-1 min-w-[40px] border px-1.5 py-1.5 text-[10px] font-bold uppercase transition-colors ${
                      added
                        ? 'border-black bg-black text-white'
                        : 'border-[#D4D4D4] bg-white text-black hover:border-black hover:bg-black hover:text-white'
                    }`}
                  >
                    {added ? <Check className="mx-auto h-3 w-3" /> : sz}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Product meta */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#767677]">
            {product.categoryLabel} &middot; {product.gender}
          </span>
          {count > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-black">
              <Star className="h-3 w-3 fill-black text-black" />
              {avg}
              <span className="text-[#767677]">({count})</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSelectedProductId(product.id)}
          className="mt-1.5 text-left text-sm font-bold leading-snug text-black transition-opacity hover:opacity-75"
        >
          {product.name}
        </button>

        {/* Color swatches */}
        <div className="mt-2.5 flex items-center gap-1.5">
          {product.colors.map((c, idx) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setSelectedColorIdx(idx)}
              title={c.name}
              aria-label={`Select color ${c.name}`}
              className={`flex h-5 w-5 items-center justify-center border transition-colors ${
                selectedColorIdx === idx ? 'border-black' : 'border-transparent hover:border-[#A3A3A3]'
              }`}
            >
              <span
                className="h-3 w-3 border border-[#D4D4D4]"
                style={{ backgroundColor: c.hex }}
              />
            </button>
          ))}
          <span className="ml-1 truncate text-[11px] text-[#767677]">
            {product.colors[selectedColorIdx]?.name}
          </span>
        </div>

        {/* Price + Action */}
        <div className="mt-auto flex items-center justify-between pt-4 border-t border-[#F0F0F0]">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-extrabold text-black">{formatCurrency(product.price)}</span>
            {product.originalPrice && (
              <span className="text-xs text-[#767677] line-through">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={(e) => handleQuickAdd(e, product.sizes[0])}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] border transition-colors ${
              quickAddedSize
                ? 'border-black bg-black text-white'
                : 'border-[#1A1A1A] bg-white text-black hover:bg-black hover:text-white disabled:border-[#D4D4D4] disabled:text-[#A3A3A3] disabled:hover:bg-white'
            }`}
          >
            {quickAddedSize ? (
              <>
                <Check className="h-3 w-3" /> Added
              </>
            ) : (
              <>
                <Plus className="h-3 w-3" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
