import { useState } from 'react';
import { Tag, Award, Truck, Wallet, Check, Copy, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';
import { FREE_SHIPPING_THRESHOLD, POINTS_REWARD, POINTS_THRESHOLD, formatCurrency } from '../utils/format';

const PROMO_OFFERS = [
  {
    code: 'ADIDAS15',
    title: '15% Off Storewide',
    description: 'Enjoy 15% off across Footwear, Men’s T-Shirts, Women’s T-Shirts, and Jackets with no minimum order.',
    badge: 'Active Offer',
  },
  {
    code: 'WELCOME500',
    title: 'Flat ₹500 Off',
    description: 'Save ₹500 instantly on orders of ₹2,500 or above. Valid on all full-price and sale items.',
    badge: 'Min ₹2,500',
  },
];

export default function OffersPage() {
  const {
    products,
    appliedPromo,
    applyPromoCode,
    clearPromoCode,
    navigateTo,
    goToCheckout,
    cart,
  } = useStore();

  const [copiedCode, setCopiedCode] = useState('');

  const saleProducts = products.filter(
    (p) => p.originalPrice && p.originalPrice > p.price
  );

  const handleCopy = (code) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // Clipboard optional in restricted contexts
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 1600);
  };

  return (
    <section className="animate-page-in mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="border-b border-black pb-6">
        <p className="label-micro">Promotions &amp; Member Benefits</p>
        <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-[-0.02em] text-black">
          Available Offers
        </h1>
        <p className="mt-1 text-xs text-[#525252]">
          Active discount codes, loyalty rewards, wallet perks, and marked-down styles currently available.
        </p>
      </div>

      {/* Promo Codes Grid */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        {PROMO_OFFERS.map((offer) => {
          const isApplied = appliedPromo === offer.code;
          return (
            <div
              key={offer.code}
              className={`flex flex-col justify-between border p-6 ${
                isApplied ? 'border-2 border-black bg-[#F5F5F5]' : 'border-[#E5E5E5] bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 bg-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                    <Tag className="h-3 w-3" /> {offer.badge}
                  </span>
                  {isApplied && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#166534]">
                      <Check className="h-3.5 w-3.5" /> Applied
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-xl font-extrabold uppercase tracking-tight text-black">
                  {offer.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                  {offer.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] pt-4">
                <div className="flex items-center gap-2 border border-dashed border-black bg-white px-3 py-2">
                  <span className="font-mono text-xs font-extrabold tracking-[0.14em] text-black">
                    {offer.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(offer.code)}
                    aria-label={`Copy ${offer.code}`}
                    className="text-[#525252] hover:text-black"
                  >
                    {copiedCode === offer.code ? (
                      <Check className="h-3.5 w-3.5 text-[#166534]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {isApplied ? (
                  <button
                    type="button"
                    onClick={clearPromoCode}
                    className="btn-secondary py-2.5 px-4 text-[10px]"
                  >
                    Remove Code
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => applyPromoCode(offer.code)}
                    className="btn-primary py-2.5 px-4 text-[10px]"
                  >
                    Apply to Checkout
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Automatic Store Perks */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            icon: Award,
            title: `+${POINTS_REWARD} Loyalty Points`,
            desc: `Automatic reward on every purchase above ${formatCurrency(POINTS_THRESHOLD)}. Redeem 1 pt = ₹1 off.`,
          },
          {
            icon: Truck,
            title: 'Free Standard Shipping',
            desc: `Zero delivery charges automatically applied on orders over ${formatCurrency(FREE_SHIPPING_THRESHOLD)}.`,
          },
          {
            icon: Wallet,
            title: '₹5,000 Starter Wallet',
            desc: 'New customer accounts automatically receive ₹5,000 in ATHLEX Wallet credit.',
          },
        ].map((perk) => {
          const Icon = perk.icon;
          return (
            <div key={perk.title} className="border border-[#E5E5E5] bg-[#F5F5F5] p-5">
              <Icon className="h-5 w-5 text-black" />
              <h3 className="mt-3 text-sm font-extrabold uppercase tracking-tight text-black">
                {perk.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#525252]">{perk.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Applied Banner + CTA */}
      {appliedPromo && cart.length > 0 && (
        <div className="mt-8 flex flex-col justify-between gap-3 border border-black bg-black p-5 text-white sm:flex-row sm:items-center">
          <p className="text-xs font-semibold">
            Promo code <strong className="font-mono">{appliedPromo}</strong> is ready on your checkout.
          </p>
          <button
            type="button"
            onClick={goToCheckout}
            className="inline-flex items-center gap-2 bg-white px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-black hover:bg-[#E5E5E5]"
          >
            <span>Go to Checkout</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Markdown / Sale Products */}
      <div className="mt-14 border-t border-[#E5E5E5] pt-10">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="label-micro">Markdowns</p>
            <h2 className="mt-1 text-2xl font-extrabold uppercase tracking-tight text-black">
              Discounted Products ({saleProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-black hover:opacity-75"
          >
            <span>View All Products</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {saleProducts.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-10 text-center text-xs text-[#525252]">
            No markdown items right now — use promo codes above to save on any product.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {saleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

