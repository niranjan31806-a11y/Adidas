import { useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ArrowRight, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/seedData';
import { formatCurrency } from '../utils/format';
import { EDITORIAL_EASE } from './MotionPrimitives';

export default function SearchOverlay() {
  const {
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    products,
    setSelectedProductId,
    navigateTo,
  } = useStore();

  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && isSearchOpen) setIsSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  const matches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.gender.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, products]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsSearchOpen(false)}
            className="fixed inset-0 top-24 z-40 bg-black/40"
          />
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="fixed left-0 right-0 top-24 z-50 border-b border-black bg-white"
          >
            <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10">
              <div className="flex items-center gap-3 border-b-2 border-black pb-3">
                <Search className="h-5 w-5 text-black shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search footwear, men's tees, women's tees, jackets..."
                  className="w-full bg-transparent text-base font-medium text-black placeholder:text-[#767677] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 text-[#525252] hover:text-black"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="label-micro mr-2">Quick categories:</span>
                {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      navigateTo('shop', { category: cat.id });
                    }}
                    className="border border-[#D4D4D4] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1A1A1A] transition-colors hover:border-black hover:bg-black hover:text-white"
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <p className="label-micro">
                    {searchQuery ? `Results (${matches.length})` : 'Featured Selection'}
                  </p>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => navigateTo('shop', { category: 'all' })}
                      className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-black hover:underline"
                    >
                      View in catalog <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {matches.length === 0 ? (
                  <p className="py-8 text-sm text-[#525252]">
                    No products matched &ldquo;{searchQuery}&rdquo;. Try searching for sneakers, cotton tee, or jacket.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {matches.map((item) => (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                        onClick={() => {
                          setSelectedProductId(item.id);
                          setIsSearchOpen(false);
                        }}
                        className="group flex items-center gap-3.5 border border-[#E5E5E5] bg-white p-2.5 text-left transition-colors hover:border-black"
                      >
                        <div className="h-16 w-16 shrink-0 overflow-hidden bg-[#F2F2F2]">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#767677]">
                            {item.categoryLabel}
                          </p>
                          <p className="truncate text-sm font-semibold text-black">{item.name}</p>
                          <p className="mt-0.5 text-xs font-bold text-black">{formatCurrency(item.price)}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
