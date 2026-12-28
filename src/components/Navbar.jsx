import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, User, Shield, Menu, X, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/seedData';
import AdidasLogo from './AdidasLogo';
import { EDITORIAL_EASE } from './MotionPrimitives';

export default function Navbar() {
  const {
    activeView,
    activeCategory,
    cartCount,
    wishlist,
    currentUser,
    navigateTo,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [badgePulse, setBadgePulse] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cartCount === 0) return;
    setBadgePulse(true);
    const t = setTimeout(() => setBadgePulse(false), 360);
    return () => clearTimeout(t);
  }, [cartCount]);

  const handleCategoryClick = (catId) => {
    navigateTo('shop', { category: catId });
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white transition-colors duration-200 ${scrolled ? 'border-b border-[#D4D4D4]' : 'border-b border-[#E5E5E5]'
        }`}
    >
      {/* Flat announcement bar */}
      <div className="bg-black text-white">
        <div className="mx-auto flex h-8 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10 text-[10px] font-semibold uppercase tracking-[0.14em]">
          <span className="truncate">Free shipping over ₹1,500 &middot; Earn +50 loyalty points above ₹1,000</span>
          <div className="hidden sm:flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('login-user')}
              className="transition-opacity hover:opacity-75"
            >
              Customer Login
            </button>
            <span className="h-3 w-px bg-[#404040]" aria-hidden="true" />
            <button
              type="button"
              onClick={() =>
                currentUser?.role === 'admin'
                  ? navigateTo('admin')
                  : navigateTo('login-admin')
              }
              className="flex items-center gap-1 transition-opacity hover:opacity-75"
            >
              <Shield className="h-3 w-3" />
              <span>{currentUser?.role === 'admin' ? 'Admin Dashboard' : 'Admin Login'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main header row */}
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="lg:hidden -ml-1 p-1.5 text-black transition-colors hover:bg-[#F5F5F5]"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="group flex items-center gap-2.5 focus-visible:outline-black"
          >
            <motion.span whileHover={{ scale: 1.04 }} transition={{ duration: 0.18 }}>
              <AdidasLogo className="h-6 w-auto" />
            </motion.span>
            <span className="text-sm font-extrabold uppercase tracking-[0.2em] text-black">
              adidas
            </span>
          </button>
        </div>

        {/* Center: Category Navigation */}
        <nav aria-label="Product categories" className="hidden lg:flex items-center gap-7 h-full">
          {CATEGORIES.map((cat) => {
            const isActive = activeView === 'shop' && activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`relative flex h-full items-center text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${isActive ? 'text-black' : 'text-[#525252] hover:text-black'
                  }`}
              >
                {cat.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-black"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            aria-label="Search products"
            className={`flex h-10 w-10 items-center justify-center transition-colors ${isSearchOpen ? 'bg-black text-white' : 'text-black hover:bg-[#F5F5F5]'
              }`}
          >
            {isSearchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
          </button>

          <button
            type="button"
            onClick={() =>
              currentUser
                ? navigateTo(currentUser.role === 'admin' ? 'admin' : 'account')
                : navigateTo('login-user')
            }
            aria-label="Wishlist"
            className="relative hidden sm:flex h-10 w-10 items-center justify-center text-black transition-colors hover:bg-[#F5F5F5]"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlist.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 bg-black" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (currentUser) {
                navigateTo(currentUser.role === 'admin' ? 'admin' : 'account');
              } else {
                navigateTo('login-user');
              }
            }}
            aria-label={currentUser ? 'Account dashboard' : 'Sign in'}
            className={`flex h-10 items-center gap-2 px-2.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${activeView === 'login-user' || activeView === 'login-admin' || activeView === 'account' || activeView === 'admin'
              ? 'bg-black text-white'
              : 'text-black hover:bg-[#F5F5F5]'
              }`}
          >
            {currentUser?.role === 'admin' ? (
              <Shield className="h-[17px] w-[17px]" />
            ) : (
              <User className="h-[17px] w-[17px]" />
            )}
            <span className="hidden md:inline max-w-[100px] truncate">
              {currentUser ? (currentUser.role === 'admin' ? 'Admin' : currentUser.name.split(' ')[0]) : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Shopping bag with ${cartCount} items`}
            className="relative flex h-10 w-10 items-center justify-center text-black transition-colors hover:bg-[#F5F5F5]"
          >
            <ShoppingBag className="h-[18px] w-[18px]" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={badgePulse ? { scale: [1, 1.28, 1], opacity: 1 } : { scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center bg-black px-1 text-[10px] font-bold text-white"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-[#E5E5E5] bg-white lg:hidden"
          >
            <div className="flex flex-col px-4 py-3">
              {CATEGORIES.map((cat) => {
                const isActive = activeView === 'shop' && activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryClick(cat.id)}
                    className={`flex items-center justify-between border-b border-[#F0F0F0] py-3.5 text-left text-xs font-bold uppercase tracking-[0.12em] transition-colors ${isActive ? 'text-black' : 'text-[#525252]'
                      }`}
                  >
                    <span>{cat.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 bg-black" />}
                  </button>
                );
              })}

              <div className="mt-3 grid grid-cols-2 gap-2 pt-1 pb-2">
                <button
                  type="button"
                  onClick={() => {
                    navigateTo('login-user');
                    setMobileMenuOpen(false);
                  }}
                  className="btn-secondary py-2.5 text-[10px]"
                >
                  Customer Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigateTo('login-admin');
                    setMobileMenuOpen(false);
                  }}
                  className="btn-primary py-2.5 text-[10px]"
                >
                  Admin Login
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
