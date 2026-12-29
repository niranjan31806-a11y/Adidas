import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  User,
  Shield,
  Menu,
  X,
  Heart,
  Settings,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import AdidasLogo from './AdidasLogo';
import { EDITORIAL_EASE } from './MotionPrimitives';

export default function Navbar() {
  const {
    activeView,
    cartCount,
    wishlist,
    appliedPromo,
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

  const navLinks = [
    { id: 'home', label: 'Home', action: () => navigateTo('home') },
    { id: 'shop', label: 'Products', action: () => navigateTo('shop', { category: 'all' }) },
    { id: 'offers', label: 'Offers', icon: Tag, badge: appliedPromo ? '1' : null, action: () => navigateTo('offers') },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, badge: wishlist.length > 0 ? String(wishlist.length) : null, action: () => navigateTo('wishlist') },
    { id: 'checkout', label: 'Checkout', action: () => navigateTo('checkout') },
    { id: 'settings', label: 'Settings', icon: Settings, action: () => navigateTo('settings') },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[#CFD1D4] bg-[#E6E7E9]'
          : 'border-b border-[#D6D8DB] bg-[#E6E7E9]'
      }`}
    >
      {/* Flat announcement bar */}
      <div className="bg-[#18191B] text-white">
        <div className="mx-auto flex h-8 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10 text-[10px] font-semibold uppercase tracking-[0.14em]">
          <span className="truncate">
            Free shipping over ₹1,500 &middot; +50 loyalty points above ₹1,000 &middot; Code ADIDAS15
          </span>
          <div className="hidden sm:flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('login-user')}
              className="transition-opacity hover:opacity-75"
            >
              Customer Login
            </button>
            <span className="h-3 w-px bg-[#3D4045]" aria-hidden="true" />
            <button
              type="button"
              onClick={() =>
                currentUser?.role === 'admin' ? navigateTo('admin') : navigateTo('login-admin')
              }
              className="flex items-center gap-1 transition-opacity hover:opacity-75"
            >
              <Shield className="h-3 w-3" />
              <span>{currentUser?.role === 'admin' ? 'Admin Dashboard' : 'Admin Login'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main header row matching reference rounded pill UI */}
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="lg:hidden -ml-1 rounded-full p-2 text-[#111214] transition-colors hover:bg-white"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="group flex items-center gap-2 focus-visible:outline-[#18191B]"
          >
            <motion.span whileHover={{ scale: 1.05 }} transition={{ duration: 0.18 }}>
              <AdidasLogo className="h-7 w-auto" />
            </motion.span>
            <span className="text-base font-extrabold uppercase tracking-[0.22em] text-[#111214]">
              ATHLEX
            </span>
          </button>
        </div>

        {/* Center dark charcoal floating pill bar with crisp white active pill */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-1 rounded-full bg-[#2B2D30] p-1 border border-[#1E2022]"
        >
          {navLinks.map((link) => {
            const isActive = activeView === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={link.action}
                className={`relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold tracking-[0.06em] transition-colors ${
                  isActive ? 'text-[#111214]' : 'text-[#E4E5E7] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 rounded-full bg-white"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
                {link.badge && (
                  <span
                    className={`relative z-10 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold leading-none ${
                      isActive ? 'bg-[#18191B] text-white' : 'bg-white text-[#18191B]'
                    }`}
                  >
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right pill controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            aria-label="Search products"
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
              isSearchOpen
                ? 'border-[#18191B] bg-[#18191B] text-white'
                : 'border-[#CFD1D4] bg-white text-[#111214] hover:border-[#18191B]'
            }`}
          >
            {isSearchOpen ? <X className="h-[17px] w-[17px]" /> : <Search className="h-[17px] w-[17px]" />}
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Shopping bag with ${cartCount} items`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#CFD1D4] bg-white text-[#111214] transition-colors hover:border-[#18191B]"
          >
            <ShoppingBag className="h-[17px] w-[17px]" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={badgePulse ? { scale: [1, 1.28, 1], opacity: 1 } : { scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#18191B] px-1 text-[10px] font-bold text-white"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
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
            aria-label={currentUser ? 'Account dashboard' : 'Log in'}
            className={`flex h-10 items-center gap-2 rounded-full border px-4 text-[11px] font-bold tracking-[0.06em] transition-colors ${
              activeView === 'login-user' ||
              activeView === 'login-admin' ||
              activeView === 'account' ||
              activeView === 'admin'
                ? 'border-[#18191B] bg-[#18191B] text-white'
                : 'border-[#CFD1D4] bg-white text-[#111214] hover:border-[#18191B]'
            }`}
          >
            {currentUser?.role === 'admin' ? (
              <Shield className="h-[15px] w-[15px]" />
            ) : (
              <User className="h-[15px] w-[15px]" />
            )}
            <span className="hidden sm:inline max-w-[100px] truncate">
              {currentUser
                ? currentUser.role === 'admin'
                  ? 'Admin'
                  : currentUser.name.split(' ')[0]
                : 'Log in'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-[#CFD1D4] bg-white lg:hidden"
          >
            <div className="flex flex-col px-4 py-3">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    link.action();
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between border-b border-[#ECEDEF] py-3.5 text-left text-xs font-bold uppercase tracking-[0.1em] ${
                    activeView === link.id ? 'text-[#111214]' : 'text-[#52565C]'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="rounded-full bg-[#18191B] px-2 py-0.5 text-[10px] text-white">
                      {link.badge}
                    </span>
                  )}
                </button>
              ))}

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
