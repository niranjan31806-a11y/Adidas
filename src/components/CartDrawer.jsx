import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Award } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  FREE_SHIPPING_THRESHOLD,
  POINTS_REWARD,
  POINTS_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatCurrency,
} from '../utils/format';
import { drawerSlideRight, modalBackdrop, EDITORIAL_EASE } from './MotionPrimitives';

export default function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartCount,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    goToCheckout,
    navigateTo,
    openProduct,
  } = useStore();

  const shipping = cartSubtotal === 0 || cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = cartSubtotal + shipping;
  const freeShipRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const qualifiesForPoints = cartSubtotal > POINTS_THRESHOLD;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <motion.div
            variants={modalBackdrop}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/50"
          />

          <motion.aside
            variants={drawerSlideRight}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-black bg-white"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-black" />
                <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-black">
                  Your Bag ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close shopping bag"
                className="flex h-8 w-8 items-center justify-center hover:bg-[#F5F5F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free shipping indicator */}
            {cart.length > 0 && (
              <div className="border-b border-[#E5E5E5] bg-[#F5F5F5] px-6 py-3">
                <p className="text-[11px] font-medium text-[#1A1A1A]">
                  {freeShipRemaining === 0
                    ? 'You unlocked complimentary standard shipping.'
                    : `Add ${formatCurrency(freeShipRemaining)} more for free shipping.`}
                </p>
                <div className="mt-2 h-1 w-full bg-[#D4D4D4]">
                  <motion.div
                    animate={{ width: `${Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className="h-full bg-black"
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag className="h-10 w-10 text-[#D4D4D4]" />
                  <p className="mt-4 text-sm font-bold uppercase tracking-[0.1em] text-black">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-xs text-[#525252]">
                    Explore footwear, men&rsquo;s and women&rsquo;s tees, and jackets.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigateTo('shop', { category: 'all' });
                    }}
                    className="btn-primary mt-6"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence>
                    {cart.map((item) => (
                      <motion.div
                        key={item.key}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                        className="flex gap-4 border-b border-[#E5E5E5] pb-4"
                      >
                        <button
                          type="button"
                          onClick={() => openProduct(item.productId)}
                          className="h-20 w-20 shrink-0 overflow-hidden bg-[#F2F2F2]"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </button>
                        <div className="flex flex-1 flex-col min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => openProduct(item.productId)}
                                className="truncate text-left text-sm font-bold text-black hover:underline"
                              >
                                {item.name}
                              </button>
                              <p className="text-[11px] text-[#767677]">
                                {item.color} &middot; {item.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="p-1 text-[#767677] transition-colors hover:text-[#991B1B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center border border-[#D4D4D4]">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, -1)}
                                aria-label="Decrease quantity"
                                className="px-2 py-1 text-black hover:bg-[#F5F5F5]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold">{item.qty}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, 1)}
                                aria-label="Increase quantity"
                                className="px-2 py-1 text-black hover:bg-[#F5F5F5]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-extrabold text-black">
                              {formatCurrency(item.price * item.qty)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-black bg-[#FAFAFA] px-6 py-5">
                <div
                  className={`mb-4 flex items-center gap-2 border p-2.5 text-[11px] font-semibold ${
                    qualifiesForPoints
                      ? 'border-[#166534] bg-[#ECFDF5] text-[#166534]'
                      : 'border-[#D4D4D4] bg-white text-[#525252]'
                  }`}
                >
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {qualifiesForPoints
                      ? `Order earns +${POINTS_REWARD} loyalty points!`
                      : `Add ${formatCurrency(POINTS_THRESHOLD + 1 - cartSubtotal)} more to earn +${POINTS_REWARD} points.`}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#525252]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-black">{formatCurrency(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#525252]">
                    <span>Shipping</span>
                    <span className="font-semibold text-black">
                      {shipping === 0 ? 'Free' : formatCurrency(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5E5E5] pt-2.5 text-sm font-extrabold text-black">
                    <span>Estimated Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={goToCheckout}
                  className="btn-primary mt-4 w-full"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
