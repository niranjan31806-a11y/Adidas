import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';
import { EDITORIAL_EASE } from './MotionPrimitives';

const PRODUCTS_PER_PAGE = 6;

export default function CatalogSection({ titleOverride, compactHeader = false }) {
  const {
    products,
    categories,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    getProductRating,
  } = useStore();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [genderFilter, setGenderFilter] = useState('All');
  const [maxPrice, setMaxPrice] = useState(10000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);

  const activeCategoryObj =
    categories.find((c) => c.id === activeCategory) || categories[0] || { id: 'all', label: 'All Products', description: '' };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (genderFilter !== 'All' && p.gender !== genderFilter) return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && p.stock === 0) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.gender.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') {
      return [...list].sort(
        (a, b) => getProductRating(b.id).avg - getProductRating(a.id).avg
      );
    }
    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, activeCategory, genderFilter, maxPrice, inStockOnly, searchQuery, sortBy, getProductRating]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));

  // Reset to page 1 when filters/category/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, genderFilter, maxPrice, inStockOnly, searchQuery, sortBy]);

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PRODUCTS_PER_PAGE;
  const pagedProducts = filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);

  const activeFilterCount =
    (genderFilter !== 'All' ? 1 : 0) +
    (maxPrice < 10000 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const resetFilters = () => {
    setGenderFilter('All');
    setMaxPrice(10000);
    setInStockOnly(false);
    setSearchQuery('');
    setSortBy('featured');
    setCurrentPage(1);
  };

  const goToPage = (pageNum) => {
    const next = Math.max(1, Math.min(totalPages, pageNum));
    setCurrentPage(next);
    document.getElementById('catalog-top-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="catalog-top-anchor" className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E5E5E5] pb-6 md:flex-row md:items-end">
        <div>
          <p className="label-micro">
            {activeCategoryObj.id === 'all' ? 'Paginated Store Catalog' : 'Category Collection'}
          </p>
          <h2
            className={`mt-1 font-extrabold uppercase tracking-[-0.025em] text-black ${
              compactHeader ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {titleOverride || activeCategoryObj.label}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#525252]">
            {activeCategoryObj.description || 'Browse engineered footwear, apparel, and outerwear.'}
          </p>
        </div>

        <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#767677]">
          {filteredProducts.length > 0
            ? `Showing ${startIndex + 1}–${Math.min(startIndex + PRODUCTS_PER_PAGE, filteredProducts.length)} of ${filteredProducts.length} products`
            : '0 Products'}
        </div>
      </div>

      {/* Category tabs + controls */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Product category filter"
          className="flex items-center gap-1 overflow-x-auto pb-1"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            const count =
              cat.id === 'all'
                ? products.length
                : products.filter((p) => p.category === cat.id).length;

            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`relative shrink-0 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
                  active ? 'text-white' : 'border border-[#E5E5E5] text-[#525252] hover:text-black'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="catalog-category-pill"
                    transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 bg-black"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <span>{cat.shortLabel || cat.label}</span>
                  <span className={active ? 'text-[#A3A3A3]' : 'text-[#767677]'}>
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
              filtersOpen || activeFilterCount > 0
                ? 'border-black bg-black text-white'
                : 'border-[#D4D4D4] bg-white text-black hover:border-black'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#525252]" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-[#D4D4D4] bg-white py-2.5 pl-9 pr-8 text-[11px] font-bold uppercase tracking-[0.08em] text-black transition-colors hover:border-black focus:border-black focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className="overflow-hidden"
          >
            <div className="mb-8 grid grid-cols-1 gap-6 border border-[#E5E5E5] bg-[#F5F5F5] p-5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="label-micro mb-2.5">Gender</p>
                <div className="flex flex-wrap gap-1.5">
                  {['All', 'Men', 'Women', 'Unisex'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGenderFilter(g)}
                      className={`border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors ${
                        genderFilter === g
                          ? 'border-black bg-black text-white'
                          : 'border-[#D4D4D4] bg-white text-black hover:border-black'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label htmlFor="price-range" className="label-micro">Max Price</label>
                  <span className="text-xs font-extrabold text-black">
                    ₹{maxPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  id="price-range"
                  type="range"
                  min={500}
                  max={10000}
                  step={500}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full cursor-pointer accent-black"
                />
                <div className="mt-1 flex justify-between text-[10px] text-[#767677]">
                  <span>₹500</span>
                  <span>₹10,000</span>
                </div>
              </div>

              <div>
                <p className="label-micro mb-2.5">Availability</p>
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-black">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 accent-black"
                  />
                  <span>In-stock items only</span>
                </label>
              </div>

              <div className="flex items-end justify-start lg:justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 border border-black bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-black transition-colors hover:bg-black hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear All Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active search chip */}
      {searchQuery.trim() && (
        <div className="mb-5 flex items-center gap-2">
          <span className="inline-flex items-center gap-2 border border-black bg-[#F5F5F5] px-3 py-1.5 text-xs font-medium text-black">
            Search: <strong>&ldquo;{searchQuery}&rdquo;</strong>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search filter"
              className="hover:opacity-60"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        </div>
      )}

      {/* Paginated Product Grid */}
      {pagedProducts.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-[#F5F5F5] px-6 py-16 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.1em] text-black">
            No products match your selection
          </p>
          <p className="mt-2 text-xs text-[#525252]">
            Adjust your category or filter settings to view more items.
          </p>
          <button type="button" onClick={resetFilters} className="btn-primary mt-6">
            Reset Filters
          </button>
        </div>
      ) : (
        <div key={`page-${safePage}-${activeCategory}`} className="animate-page-in grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pagedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Bottom Page Navigation */}
      {filteredProducts.length > 0 && (
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E5E5E5] pt-6 sm:flex-row">
          <p className="text-xs font-medium text-[#525252]">
            Page <strong className="text-black">{safePage}</strong> of{' '}
            <strong className="text-black">{totalPages}</strong> &middot;{' '}
            Showing {startIndex + 1}–{Math.min(startIndex + PRODUCTS_PER_PAGE, filteredProducts.length)} of {filteredProducts.length}
          </p>

          <nav aria-label="Catalog pagination" className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => goToPage(safePage - 1)}
              className="inline-flex items-center gap-1 border border-[#D4D4D4] bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
              const active = pageNum === safePage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => goToPage(pageNum)}
                  className={`h-9 min-w-[36px] border px-2 text-xs font-bold transition-colors ${
                    active
                      ? 'border-black bg-black text-white'
                      : 'border-[#D4D4D4] bg-white text-black hover:border-black'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="inline-flex items-center gap-1 border border-[#D4D4D4] bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </nav>
        </div>
      )}
    </section>
  );
}
