import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/format';

export default function WishlistPage() {
  const {
    products,
    wishlist,
    toggleWishlist,
    clearWishlist,
    addToCart,
    openProduct,
    navigateTo,
  } = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <section className="animate-page-in mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-black pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="label-micro">Saved Collection</p>
          <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-[-0.02em] text-black">
            Wishlist ({savedProducts.length})
          </h1>
          <p className="mt-1 text-xs text-[#525252]">
            Items you saved for later across Footwear, Men&rsquo;s T-Shirts, Women&rsquo;s T-Shirts, and Jackets.
          </p>
        </div>
        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="btn-secondary py-2.5 text-[10px]"
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-10 border border-[#E5E5E5] bg-[#F5F5F5] px-6 py-20 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#A3A3A3]" />
          <h2 className="mt-4 text-sm font-bold uppercase tracking-[0.12em] text-black">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-xs text-[#525252]">
            Tap the heart icon on any product to save it here.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="btn-primary mt-6"
          >
            Browse All Products
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {savedProducts.map((product) => (
            <motion.article
              key={product.id}
              layout
              className="group flex flex-col border border-[#E5E5E5] bg-white transition-colors hover:border-black"
            >
              <button
                type="button"
                onClick={() => openProduct(product.id)}
                className="relative aspect-square w-full overflow-hidden bg-[#F2F2F2]"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                {product.badge && (
                  <span className="absolute left-3 top-3 bg-black px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                    {product.badge}
                  </span>
                )}
              </button>

              <div className="flex flex-1 flex-col p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#767677]">
                  {product.categoryLabel} &middot; {product.gender}
                </p>
                <button
                  type="button"
                  onClick={() => openProduct(product.id)}
                  className="mt-1 text-left text-sm font-bold text-black hover:underline"
                >
                  {product.name}
                </button>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-sm font-extrabold text-black">
                    {formatCurrency(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-xs text-[#767677] line-through">
                      {formatCurrency(product.originalPrice)}
                    </span>
                  )}
                </div>

                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    type="button"
                    disabled={product.stock === 0}
                    onClick={() => addToCart(product, product.sizes?.[0], product.colors?.[0]?.name, true)}
                    className="btn-primary flex-1 py-2.5 text-[10px]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>{product.stock === 0 ? 'Sold Out' : 'Move to Bag'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="border border-[#D4D4D4] px-3 text-[#525252] transition-colors hover:border-[#991B1B] hover:text-[#991B1B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <div className="mt-10 flex justify-end">
        <button
          type="button"
          onClick={() => navigateTo('shop', { category: 'all' })}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-black hover:opacity-75"
        >
          <span>Continue Exploring All Products</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}

