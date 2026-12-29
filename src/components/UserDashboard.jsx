import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LogOut,
  Package,
  Heart,
  MessageSquare,
  ShoppingBag,
  Trash2,
  User,
  Award,
  Wallet,
  Check,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Settings,
  Pin,
  PinOff,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { StarRow } from './ReviewsSection';
import AccountSettingsPanel from './AccountSettingsPanel';
import { POINTS_REWARD, POINTS_THRESHOLD, formatCurrency } from '../utils/format';
import { EDITORIAL_EASE, pageTransition } from './MotionPrimitives';

export default function UserDashboard() {
  const {
    currentUser,
    logout,
    orders,
    wishlist,
    products,
    reviews,
    toggleWishlist,
    addToCart,
    openProduct,
    updateProfile,
    topUpWallet,
    navigateTo,
    goToCheckout,
  } = useStore();

  const [tab, setTab] = useState('profile');
  const [navHovered, setNavHovered] = useState(false);
  const [navPinned, setNavPinned] = useState(false);
  const navExpanded = navHovered || navPinned;

  // Editable Profile Details state
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    dob: '',
    gender: 'Prefer not to say',
    shoeSize: 'UK 9',
    apparelSize: 'M',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Wallet top-up state
  const [topUpAmount, setTopUpAmount] = useState('1000');
  const [topUpSource, setTopUpSource] = useState('UPI');
  const [walletError, setWalletError] = useState('');

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name || '',
        phone: currentUser.phone || '',
        dob: currentUser.dob || '',
        gender: currentUser.gender || 'Prefer not to say',
        shoeSize: currentUser.shoeSize || 'UK 9',
        apparelSize: currentUser.apparelSize || 'M',
        address: currentUser.address || '',
        city: currentUser.city || '',
        state: currentUser.state || '',
        postalCode: currentUser.postalCode || '',
        country: currentUser.country || 'India',
      });
    }
  }, [currentUser]);

  const userOrders = useMemo(
    () => orders.filter((o) => o.customerEmail.toLowerCase() === currentUser?.email?.toLowerCase()),
    [orders, currentUser]
  );

  const savedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  const myReviews = useMemo(
    () => reviews.filter((r) => r.author.toLowerCase() === currentUser?.name?.toLowerCase()),
    [reviews, currentUser]
  );

  if (!currentUser) return null;

  const pointsBalance = currentUser.points || 0;
  const walletBalance = currentUser.walletBalance || 0;
  const pointsHistory = Array.isArray(currentUser.pointsHistory) ? currentUser.pointsHistory : [];
  const walletHistory = Array.isArray(currentUser.walletHistory) ? currentUser.walletHistory : [];

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile(profileForm);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 1800);
  };

  const handleTopUp = (e) => {
    e.preventDefault();
    setWalletError('');
    const res = topUpWallet(topUpAmount, topUpSource);
    if (!res.ok) setWalletError(res.error);
  };

  const profileCompletionFields = [
    profileForm.name,
    profileForm.phone,
    profileForm.dob,
    profileForm.address,
    profileForm.city,
    profileForm.state,
    profileForm.postalCode,
  ];
  const filledCount = profileCompletionFields.filter((v) => String(v || '').trim().length > 0).length;
  const completionPct = Math.round((filledCount / profileCompletionFields.length) * 100);

  return (
    <motion.section
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-black pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="label-micro">
            Customer Dashboard &middot; {currentUser.tier} &middot; Member since {currentUser.memberSince}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-[-0.02em] text-black">
            {currentUser.name}
          </h1>
          <p className="mt-1 text-xs text-[#525252]">{currentUser.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="btn-secondary py-2.5"
          >
            Continue Shopping
          </button>
          <button type="button" onClick={logout} className="btn-primary py-2.5">
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Dashboard KPIs */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'ATHLEX Wallet',
            value: formatCurrency(walletBalance),
            sub: 'Ready for instant checkout',
            icon: Wallet,
            target: 'wallet',
          },
          {
            label: 'Loyalty Points',
            value: `${pointsBalance} pts`,
            sub: `Worth ${formatCurrency(pointsBalance)} off`,
            icon: Award,
            target: 'points',
          },
          {
            label: 'Total Orders',
            value: userOrders.length,
            sub: 'View tracking & receipts',
            icon: Package,
            target: 'orders',
          },
          {
            label: 'Saved Items',
            value: savedProducts.length,
            sub: 'In your wishlist',
            icon: Heart,
            target: 'wishlist',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          const isActive = tab === stat.target;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => setTab(stat.target)}
              className={`border p-5 text-left transition-colors ${
                isActive
                  ? 'border-black bg-black text-white'
                  : 'border-[#E5E5E5] bg-[#F5F5F5] text-black hover:border-black'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className={`text-[10px] font-bold uppercase tracking-[0.12em] ${isActive ? 'text-[#A3A3A3]' : 'text-[#525252]'}`}>
                  {stat.label}
                </p>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight">{stat.value}</p>
              <p className={`mt-1 text-[11px] ${isActive ? 'text-[#D4D4D4]' : 'text-[#767677]'}`}>
                {stat.sub}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main layout with hover-expandable left vertical navigation rail */}
      <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* LEFT HOVER-EXPANDABLE NAVIGATION SIDEBAR */}
        <aside
          onMouseEnter={() => setNavHovered(true)}
          onMouseLeave={() => setNavHovered(false)}
          className={`shrink-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-28 ${
            navExpanded ? 'lg:w-64' : 'lg:w-[70px]'
          }`}
        >
          <nav
            aria-label="Dashboard sections"
            className="overflow-hidden border border-[#D4D4D4] bg-white"
          >
            {/* Header + pin control */}
            <div className="flex h-12 items-center justify-between border-b border-[#E5E5E5] bg-[#F5F5F5] px-4">
              <span
                className={`overflow-hidden whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.16em] text-[#525252] transition-all duration-200 ${
                  navExpanded ? 'w-auto opacity-100' : 'lg:w-0 lg:opacity-0'
                }`}
              >
                Account Menu
              </span>
              <button
                type="button"
                onClick={() => setNavPinned((v) => !v)}
                aria-label={navPinned ? 'Unpin navigation menu' : 'Pin navigation menu open'}
                title={navPinned ? 'Auto-collapse on mouse leave' : 'Keep navigation expanded'}
                className="hidden h-7 w-7 shrink-0 items-center justify-center border border-transparent text-[#525252] transition-colors hover:border-black hover:text-black lg:flex"
              >
                {navPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
              </button>
            </div>

            {/* Line-by-line vertical navigation buttons */}
            <div className="flex flex-col divide-y divide-[#F0F0F0]">
              {[
                { id: 'profile', label: 'Profile Details', icon: User },
                { id: 'points', label: 'Loyalty Points', count: pointsBalance, icon: Award },
                { id: 'wallet', label: 'ATHLEX Wallet', icon: Wallet },
                { id: 'orders', label: 'Orders', count: userOrders.length, icon: Package },
                { id: 'wishlist', label: 'Saved Wishlist', count: savedProducts.length, icon: Heart },
                { id: 'reviews', label: 'My Reviews', count: myReviews.length, icon: MessageSquare },
                { id: 'settings', label: 'Settings', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => setTab(item.id)}
                    className={`group relative flex h-12 w-full items-center gap-3.5 border-l-2 px-5 text-left transition-all duration-200 ${
                      active
                        ? 'border-l-black bg-black text-white'
                        : 'border-l-transparent bg-white text-[#525252] hover:border-l-black hover:bg-[#F5F5F5] hover:text-black'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span
                      className={`flex flex-1 items-center justify-between gap-2 overflow-hidden whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.1em] transition-all duration-200 ${
                        navExpanded ? 'opacity-100' : 'lg:w-0 lg:opacity-0'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.count !== undefined ? (
                        <span
                          className={`px-1.5 py-0.5 text-[9px] font-extrabold leading-none ${
                            active ? 'bg-white text-black' : 'bg-[#ECECEC] text-[#1A1A1A]'
                          }`}
                        >
                          {item.count}
                        </span>
                      ) : (
                        <ChevronRight
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            active ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                          }`}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Profile Completion Card (shown smoothly when expanded) */}
          <div
            className={`mt-4 overflow-hidden border border-[#E5E5E5] bg-white transition-all duration-300 ${
              navExpanded ? 'max-h-72 p-5 opacity-100' : 'lg:max-h-0 lg:border-0 lg:p-0 lg:opacity-0 max-h-72 p-5 opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="label-micro">Profile Completion</p>
              <span className="text-xs font-extrabold text-black">{completionPct}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-[#E5E5E5]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionPct}%` }}
                transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                className="h-full bg-black"
              />
            </div>

            <div className="mt-4 space-y-2 border-t border-[#F0F0F0] pt-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#767677]">Phone</span>
                <span className="truncate font-semibold text-black">{currentUser.phone || 'Not added'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#767677]">City</span>
                <span className="truncate font-semibold text-black">{currentUser.city || 'Not added'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#767677]">Footwear</span>
                <span className="font-semibold text-black">{currentUser.shoeSize || '—'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#767677]">Apparel</span>
                <span className="font-semibold text-black">{currentUser.apparelSize || '—'}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Active Panel */}
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            {/* PROFILE DETAILS EDITABLE COLUMN */}
            {tab === 'profile' && (
              <motion.form
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                onSubmit={handleProfileSave}
                className="border border-[#E5E5E5] bg-white p-6 sm:p-8"
              >
                <div className="border-b border-[#E5E5E5] pb-4">
                  <p className="label-micro">Personal &amp; Shipping Column</p>
                  <h2 className="mt-1 text-xl font-extrabold uppercase tracking-tight text-black">
                    Profile Details
                  </h2>
                  <p className="mt-1 text-xs text-[#525252]">
                    Save your details once to automatically pre-fill the checkout page.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="prof-name" className="label-micro mb-1.5 block">Full Name</label>
                    <input
                      id="prof-name"
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-email" className="label-micro mb-1.5 block">Email Address</label>
                    <input
                      id="prof-email"
                      type="email"
                      value={currentUser.email}
                      disabled
                      className="input-field bg-[#F5F5F5] text-[#767677] cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-phone" className="label-micro mb-1.5 block">Phone Number</label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="+91 98450 22190"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-dob" className="label-micro mb-1.5 block">Date of Birth</label>
                    <input
                      id="prof-dob"
                      type="date"
                      value={profileForm.dob}
                      onChange={(e) => setProfileForm({ ...profileForm, dob: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-gender" className="label-micro mb-1.5 block">Gender Preference</label>
                    <select
                      id="prof-gender"
                      value={profileForm.gender}
                      onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                      className="input-field"
                    >
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                      <option value="Unisex">Unisex</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="prof-shoe" className="label-micro mb-1.5 block">Shoe Size</label>
                      <select
                        id="prof-shoe"
                        value={profileForm.shoeSize}
                        onChange={(e) => setProfileForm({ ...profileForm, shoeSize: e.target.value })}
                        className="input-field"
                      >
                        {['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11', 'UK 12'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="prof-apparel" className="label-micro mb-1.5 block">Apparel Size</label>
                      <select
                        id="prof-apparel"
                        value={profileForm.apparelSize}
                        onChange={(e) => setProfileForm({ ...profileForm, apparelSize: e.target.value })}
                        className="input-field"
                      >
                        {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-[#E5E5E5] pt-6">
                  <p className="label-micro mb-4">Default Delivery Address</p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="prof-addr" className="label-micro mb-1.5 block">Street Address</label>
                      <input
                        id="prof-addr"
                        type="text"
                        value={profileForm.address}
                        onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                        placeholder="House / Street / Apartment"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-city" className="label-micro mb-1.5 block">City</label>
                      <input
                        id="prof-city"
                        type="text"
                        value={profileForm.city}
                        onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                        placeholder="Bengaluru"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-state" className="label-micro mb-1.5 block">State</label>
                      <input
                        id="prof-state"
                        type="text"
                        value={profileForm.state}
                        onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                        placeholder="Karnataka"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-pin" className="label-micro mb-1.5 block">Postal Code</label>
                      <input
                        id="prof-pin"
                        type="text"
                        value={profileForm.postalCode}
                        onChange={(e) => setProfileForm({ ...profileForm, postalCode: e.target.value })}
                        placeholder="560038"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-country" className="label-micro mb-1.5 block">Country</label>
                      <input
                        id="prof-country"
                        type="text"
                        value={profileForm.country}
                        onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex items-center justify-end gap-3 border-t border-[#E5E5E5] pt-5">
                  <button type="submit" className="btn-primary py-3.5 px-8">
                    {profileSaved ? (
                      <>
                        <Check className="h-4 w-4" /> Saved
                      </>
                    ) : (
                      'Save Profile Details'
                    )}
                  </button>
                </div>
              </motion.form>
            )}

            {/* LOYALTY POINTS MANAGEMENT */}
            {tab === 'points' && (
              <motion.div
                key="points"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-6"
              >
                <div className="border border-black bg-black p-6 text-white sm:p-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
                        ATHLEX Club Loyalty Rewards
                      </p>
                      <p className="mt-2 text-4xl font-extrabold tracking-tight">
                        {pointsBalance} <span className="text-lg font-semibold text-[#A3A3A3]">points</span>
                      </p>
                      <p className="mt-1 text-xs text-[#D4D4D4]">
                        Redeemable value: <strong className="text-white">{formatCurrency(pointsBalance)}</strong> off your next purchase (1 pt = ₹1).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={goToCheckout}
                      className="bg-white px-5 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-black hover:bg-[#E5E5E5]"
                    >
                      Use at Checkout
                    </button>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#262626] pt-5 text-xs text-[#D4D4D4] sm:grid-cols-2">
                    <div className="border border-[#2E2E2E] p-3.5">
                      <p className="font-bold uppercase tracking-[0.1em] text-white">Earning Rule</p>
                      <p className="mt-1">
                        Earn <strong>+{POINTS_REWARD} points</strong> on every order above {formatCurrency(POINTS_THRESHOLD)}.
                      </p>
                    </div>
                    <div className="border border-[#2E2E2E] p-3.5">
                      <p className="font-bold uppercase tracking-[0.1em] text-white">Discount Rule</p>
                      <p className="mt-1">
                        Apply any amount of points at checkout for instant discount (1 point = ₹1).
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border border-[#E5E5E5] bg-white p-6">
                  <h3 className="border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                    Points Ledger History
                  </h3>
                  {pointsHistory.length === 0 ? (
                    <p className="py-8 text-center text-xs text-[#525252]">
                      No points activity yet. Place an order above {formatCurrency(POINTS_THRESHOLD)} to earn +{POINTS_REWARD} points.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#F0F0F0]">
                      {pointsHistory.map((entry) => (
                        <div key={entry.id} className="flex items-center justify-between gap-4 py-3.5 text-xs">
                          <div>
                            <p className="font-semibold text-black">{entry.description}</p>
                            <p className="text-[11px] text-[#767677]">{entry.date}</p>
                          </div>
                          <span
                            className={`shrink-0 font-extrabold ${
                              entry.type === 'earned' ? 'text-[#166534]' : 'text-[#991B1B]'
                            }`}
                          >
                            {entry.type === 'earned' ? '+' : '−'}{entry.amount} pts
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ADIDAS WALLET */}
            {tab === 'wallet' && (
              <motion.div
                key="wallet"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                  {/* Balance card */}
                  <div className="flex flex-col justify-between border border-black bg-black p-6 text-white md:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
                          ATHLEX Wallet
                        </span>
                        <Wallet className="h-5 w-5 text-white" />
                      </div>
                      <p className="mt-5 text-4xl font-extrabold tracking-tight">
                        {formatCurrency(walletBalance)}
                      </p>
                      <p className="mt-1 text-xs text-[#D4D4D4]">Available balance</p>
                    </div>
                    <p className="mt-8 border-t border-[#262626] pt-4 text-[11px] text-[#A3A3A3]">
                      One-click payment at checkout with zero extra fees.
                    </p>
                  </div>

                  {/* Top-up form */}
                  <form
                    onSubmit={handleTopUp}
                    className="border border-[#E5E5E5] bg-white p-6 md:col-span-7"
                  >
                    <p className="label-micro">Add Money to ATHLEX Wallet</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {[500, 1000, 2500, 5000].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setTopUpAmount(String(amt))}
                          className={`border px-3.5 py-2 text-xs font-bold transition-colors ${
                            Number(topUpAmount) === amt
                              ? 'border-black bg-black text-white'
                              : 'border-[#D4D4D4] text-black hover:border-black'
                          }`}
                        >
                          +{formatCurrency(amt)}
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="wl-amt" className="label-micro mb-1 block">Amount (₹)</label>
                        <input
                          id="wl-amt"
                          type="number"
                          min="1"
                          value={topUpAmount}
                          onChange={(e) => setTopUpAmount(e.target.value)}
                          className="input-field font-bold"
                        />
                      </div>
                      <div>
                        <label htmlFor="wl-src" className="label-micro mb-1 block">Funding Source</label>
                        <select
                          id="wl-src"
                          value={topUpSource}
                          onChange={(e) => setTopUpSource(e.target.value)}
                          className="input-field"
                        >
                          <option value="UPI">UPI Instant</option>
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="Debit / Credit Card">Debit / Credit Card</option>
                        </select>
                      </div>
                    </div>

                    {walletError && (
                      <p className="mt-2 text-xs font-semibold text-[#991B1B]">{walletError}</p>
                    )}

                    <button type="submit" className="btn-primary mt-5 w-full py-3">
                      <Plus className="h-4 w-4" />
                      <span>Add {formatCurrency(Number(topUpAmount) || 0)} to Wallet</span>
                    </button>
                  </form>
                </div>

                {/* Wallet History */}
                <div className="border border-[#E5E5E5] bg-white p-6">
                  <h3 className="border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                    Wallet Transactions
                  </h3>
                  {walletHistory.length === 0 ? (
                    <p className="py-8 text-center text-xs text-[#525252]">
                      No wallet transactions recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#F0F0F0]">
                      {walletHistory.map((tx) => (
                        <div key={tx.id} className="flex items-center justify-between gap-4 py-3.5 text-xs">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-7 w-7 items-center justify-center border ${
                                tx.type === 'credit'
                                  ? 'border-[#166534] bg-[#ECFDF5] text-[#166534]'
                                  : 'border-[#D4D4D4] bg-[#F5F5F5] text-black'
                              }`}
                            >
                              {tx.type === 'credit' ? (
                                <ArrowDownLeft className="h-3.5 w-3.5" />
                              ) : (
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <div>
                              <p className="font-semibold text-black">{tx.description}</p>
                              <p className="text-[11px] text-[#767677]">{tx.date}</p>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 font-extrabold ${
                              tx.type === 'credit' ? 'text-[#166534]' : 'text-black'
                            }`}
                          >
                            {tx.type === 'credit' ? '+' : '−'}{formatCurrency(tx.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ORDERS */}
            {tab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                {userOrders.length === 0 ? (
                  <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-12 text-center">
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-black">
                      No orders placed yet
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTo('shop', { category: 'all' })}
                      className="btn-primary mt-5"
                    >
                      Shop Catalog
                    </button>
                  </div>
                ) : (
                  userOrders.map((order) => (
                    <div key={order.id} className="border border-[#E5E5E5] bg-white p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F0F0] pb-4">
                        <div>
                          <p className="font-mono text-sm font-extrabold text-black">{order.id}</p>
                          <p className="text-xs text-[#767677]">
                            Placed {order.date} &middot; {order.paymentMethod || 'Card'}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {order.pointsEarned > 0 && (
                            <span className="border border-[#166534] bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                              +{order.pointsEarned} pts
                            </span>
                          )}
                          {order.pointsUsed > 0 && (
                            <span className="border border-[#991B1B] bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-bold text-[#991B1B]">
                              −{order.pointsUsed} pts used
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                              order.status === 'Delivered'
                                ? 'bg-[#ECFDF5] text-[#166534]'
                                : order.status === 'Cancelled'
                                ? 'bg-[#FEF2F2] text-[#991B1B]'
                                : 'bg-[#F5F5F5] text-black border border-[#D4D4D4]'
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-sm font-extrabold text-black">
                            {formatCurrency(order.total)}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2 text-xs text-[#333333]">
                        {order.items.map((item, i) => (
                          <div key={`${order.id}-${i}`} className="flex justify-between">
                            <span>
                              {item.name} &middot; Size {item.size} &times; {item.qty}
                            </span>
                            <span className="font-semibold text-black">
                              {formatCurrency(item.price * item.qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                      {order.shippingAddress && (
                        <p className="mt-3 border-t border-[#F0F0F0] pt-3 text-[11px] text-[#767677]">
                          Delivered to: {order.shippingAddress}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* WISHLIST */}
            {tab === 'wishlist' && (
              <motion.div
                key="wishlist"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                {savedProducts.length === 0 ? (
                  <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-12 text-center">
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-black">
                      Your wishlist is empty
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {savedProducts.map((p) => (
                      <div key={p.id} className="flex flex-col border border-[#E5E5E5] bg-white">
                        <button
                          type="button"
                          onClick={() => openProduct(p.id)}
                          className="aspect-square overflow-hidden bg-[#F2F2F2]"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </button>
                        <div className="flex flex-1 flex-col p-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#767677]">
                            {p.categoryLabel}
                          </p>
                          <p className="mt-1 text-sm font-bold text-black">{p.name}</p>
                          <p className="mt-1 text-sm font-extrabold text-black">
                            {formatCurrency(p.price)}
                          </p>
                          <div className="mt-4 flex gap-2">
                            <button
                              type="button"
                              onClick={() => addToCart(p, p.sizes[0], p.colors[0]?.name, true)}
                              className="btn-primary flex-1 py-2 text-[10px]"
                            >
                              <ShoppingBag className="h-3 w-3" /> Add to Bag
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(p.id, p.name)}
                              aria-label="Remove from saved"
                              className="border border-[#D4D4D4] px-2.5 text-[#525252] hover:border-black hover:text-[#991B1B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* SETTINGS MENU */}
            {tab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <AccountSettingsPanel role="user" />
              </motion.div>
            )}

            {/* MY REVIEWS */}
            {tab === 'reviews' && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                {myReviews.length === 0 ? (
                  <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-12 text-center">
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-black">
                      You have not published any reviews yet
                    </p>
                    <p className="mt-1 text-xs text-[#525252]">
                      Open any product page or scroll to Community Reviews to share feedback.
                    </p>
                  </div>
                ) : (
                  myReviews.map((rev) => (
                    <div key={rev.id} className="border border-[#E5E5E5] bg-white p-5">
                      <StarRow rating={rev.rating} />
                      <h3 className="mt-2 text-sm font-bold text-black">{rev.title}</h3>
                      <p className="mt-1 text-sm text-[#333333]">{rev.comment}</p>
                      <p className="mt-2 text-[11px] text-[#767677]">{rev.date}</p>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
