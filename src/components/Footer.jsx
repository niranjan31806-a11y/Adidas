import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/seedData';
import AdidasLogo from './AdidasLogo';

export default function Footer() {
  const { navigateTo } = useStore();

  return (
    <footer className="mt-20 border-t border-black bg-black text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div>
            <div className="flex items-center gap-2.5">
              <AdidasLogo inverted className="h-6 w-auto" />
              <span className="text-sm font-extrabold uppercase tracking-[0.2em]">adidas</span>
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#A3A3A3]">
              Disciplined athletic footwear, everyday cotton essentials for men and women, and technical weather outerwear built for lasting performance.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              Categories
            </h4>
            <ul className="mt-4 space-y-2.5">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigateTo('shop', { category: cat.id })}
                    className="text-xs text-[#A3A3A3] transition-colors hover:text-white"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Accounts */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              Account &amp; Portals
            </h4>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('login-user')}
                  className="inline-flex items-center gap-1 text-xs text-[#A3A3A3] transition-colors hover:text-white"
                >
                  Customer Login <ArrowUpRight className="h-3 w-3" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('login-admin')}
                  className="inline-flex items-center gap-1 text-xs text-[#A3A3A3] transition-colors hover:text-white"
                >
                  Administrator Login <ArrowUpRight className="h-3 w-3" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'all' })}
                  className="text-xs text-[#A3A3A3] transition-colors hover:text-white"
                >
                  Customer Reviews
                </button>
              </li>
            </ul>
          </div>

          {/* Demo Access Info */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              Store Standards
            </h4>
            <div className="mt-4 space-y-2 text-xs text-[#A3A3A3]">
              <p>Free standard shipping on orders over ₹1,500.</p>
              <p>Earn +50 loyalty points on orders above ₹1,000.</p>
              <p>Promo code: <span className="font-bold text-white">ADIDAS15</span> for 15% off.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#262626] pt-6 text-[11px] text-[#737373] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} adidas Storefront Concept. Built with React.</p>
          <div className="flex flex-wrap gap-6 uppercase tracking-[0.1em]">
            <span>Privacy Policy</span>
            <span>Terms of Use</span>
            <span>Accessibility</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
