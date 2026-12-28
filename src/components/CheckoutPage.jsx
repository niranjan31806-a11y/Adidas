import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Wallet,
  CreditCard,
  Smartphone,
  Banknote,
  Lock,
  ShieldCheck,
  Plus,
  Minus,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  EXPRESS_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  POINTS_REWARD,
  POINTS_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatCurrency,
} from '../utils/format';
import { pageTransition } from './MotionPrimitives';

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    currentUser,
    updateCartQty,
    removeFromCart,
    updateProfile,
    topUpWallet,
    placeOrder,
    navigateTo,
    notify,
  } = useStore();

  // Shipping & contact details (auto-populated from profile!)
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [stateName, setStateName] = useState(currentUser?.state || '');
  const [postalCode, setPostalCode] = useState(currentUser?.postalCode || '');
  const [country, setCountry] = useState(currentUser?.country || 'India');
  const [saveToProfile, setSaveToProfile] = useState(Boolean(currentUser));

  // Delivery & promo
  const [deliveryMethod, setDeliveryMethod] = useState('standard'); // 'standard' | 'express'
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  // Loyalty points redemption
  const [usePoints, setUsePoints] = useState(false);
  const [pointsInput, setPointsInput] = useState(0);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState(
    currentUser?.role === 'user' ? 'adidas Wallet' : 'Credit / Debit Card'
  );
  const [cardName, setCardName] = useState(currentUser?.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (currentUser) {
      if (!fullName) setFullName(currentUser.name || '');
      if (!email) setEmail(currentUser.email || '');
      if (!phone) setPhone(currentUser.phone || '');
      if (!address) setAddress(currentUser.address || '');
      if (!city) setCity(currentUser.city || '');
      if (!stateName) setStateName(currentUser.state || '');
      if (!postalCode) setPostalCode(currentUser.postalCode || '');
      if (!country) setCountry(currentUser.country || 'India');
    }
  }, [currentUser?.id]);

  if (cart.length === 0) {
    return (
      <motion.section
        variants={pageTransition}
        initial="initial"
        animate="animate"
        exit="exit"
        className="mx-auto max-w-xl px-4 py-20 text-center"
      >
        <div className="border border-black bg-white p-10">
          <p className="label-micro">Checkout</p>
          <h1 className="mt-2 text-2xl font-extrabold uppercase text-black">
            Your shopping bag is empty
          </h1>
          <p className="mt-2 text-xs text-[#525252]">
            Add footwear, t-shirts, or jackets before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="btn-primary mt-6"
          >
            Browse Catalog
          </button>
        </div>
      </motion.section>
    );
  }

  const promoDiscount = promoApplied ? Math.round(cartSubtotal * 0.15) : 0;
  const maxPointsAvailable = currentUser ? currentUser.points || 0 : 0;
  const maxPointsForOrder = Math.min(maxPointsAvailable, Math.max(0, cartSubtotal - promoDiscount));
  const effectivePointsUsed = usePoints
    ? Math.max(0, Math.min(maxPointsForOrder, Math.floor(Number(pointsInput) || 0)))
    : 0;
  const shippingFee =
    deliveryMethod === 'express'
      ? EXPRESS_SHIPPING_FEE
      : cartSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
  const grandTotal = Math.max(0, cartSubtotal - promoDiscount - effectivePointsUsed + shippingFee);
  const qualifiesForPoints = cartSubtotal > POINTS_THRESHOLD;
  const walletBalance = currentUser?.walletBalance || 0;
  const walletShortfall = Math.max(0, grandTotal - walletBalance);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'ADIDAS15') {
      setPromoApplied(true);
      notify('Promo ADIDAS15 applied — 15% discount added', 'success');
    } else {
      notify('Invalid code. Try ADIDAS15 for 15% off.', 'neutral');
    }
  };

  const handleTogglePoints = (checked) => {
    setUsePoints(checked);
    setPointsInput(checked ? maxPointsForOrder : 0);
  };

  const handleQuickWalletTopUp = () => {
    const needed = Math.max(1000, Math.ceil(walletShortfall / 500) * 500);
    topUpWallet(needed, 'Instant Checkout Top-Up');
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim() || !email.includes('@') || !phone.trim()) {
      setFormError('Please provide your full name, valid email address, and phone number.');
      return;
    }
    if (!address.trim() || !city.trim() || !stateName.trim() || !postalCode.trim()) {
      setFormError('Please complete your full shipping address (street, city, state, postal code).');
      return;
    }
    if (paymentMethod === 'Credit / Debit Card') {
      if (cardNumber.replace(/\s+/g, '').length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setFormError('Please enter valid demo card details (12+ digits, MM/YY expiry, 3-digit CVV).');
        return;
      }
    }
    if (paymentMethod === 'UPI' && !upiId.includes('@')) {
      setFormError('Please enter a valid UPI ID (e.g. name@upi).');
      return;
    }
    if (paymentMethod === 'adidas Wallet') {
      if (!currentUser) {
        setFormError('Please sign in to your customer account to pay using adidas Wallet.');
        return;
      }
      if (walletBalance < grandTotal) {
        setFormError(
          `Insufficient adidas Wallet balance (${formatCurrency(walletBalance)}). Add ${formatCurrency(walletShortfall)} or switch payment method.`
        );
        return;
      }
    }

    if (currentUser && saveToProfile) {
      updateProfile({
        name: fullName,
        phone,
        address,
        city,
        state: stateName,
        postalCode,
        country,
      });
    }

    const res = placeOrder({
      shippingInfo: { fullName, email, phone, address, city, state: stateName, postalCode, country },
      promoDiscount,
      pointsToRedeem: effectivePointsUsed,
      deliveryMethod,
      paymentMethod,
    });

    if (!res.ok) {
      setFormError(res.error);
    }
  };

  return (
    <motion.section
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10"
    >
      {/* Top header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-black pb-5 sm:flex-row sm:items-end">
        <div>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#525252] hover:text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Continue Shopping
          </button>
          <h1 className="text-3xl font-extrabold uppercase tracking-[-0.02em] text-black">
            Secure Checkout
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#166534]">
          <Lock className="h-4 w-4" />
          <span>Encrypted Demo Checkout</span>
        </div>
      </div>

      {/* Sign in prompt if guest */}
      {!currentUser && (
        <div className="mb-8 flex flex-col justify-between gap-3 border border-black bg-[#F5F5F5] p-4 sm:flex-row sm:items-center">
          <div className="text-xs text-[#1A1A1A]">
            <strong className="uppercase tracking-[0.08em]">Sign in for Loyalty Points &amp; adidas Wallet</strong>
            <p className="mt-0.5 text-[#525252]">
              Earn +50 points on orders above ₹1,000, redeem existing points, and pay faster with your wallet.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('login-user')}
            className="btn-primary shrink-0 py-2.5 text-[10px]"
          >
            Customer Login
          </button>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-10 lg:grid-cols-12" noValidate>
        {/* LEFT COLUMN */}
        <div className="space-y-8 lg:col-span-7">
          {/* 1. Shipping & Contact */}
          <div className="border border-[#E5E5E5] bg-white p-6">
            <h2 className="flex items-center gap-2.5 border-b border-[#E5E5E5] pb-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
              <span className="flex h-5 w-5 items-center justify-center bg-black text-[10px] text-white">1</span>
              Contact &amp; Shipping Details
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="co-name" className="label-micro mb-1 block">Full Name *</label>
                <input
                  id="co-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="co-email" className="label-micro mb-1 block">Email Address *</label>
                <input
                  id="co-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="label-micro mb-1 block">Phone Number *</label>
                <input
                  id="co-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98450 22190"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-addr" className="label-micro mb-1 block">Street Address / Apartment *</label>
                <input
                  id="co-addr"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="42 MG Road, Indiranagar"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="co-city" className="label-micro mb-1 block">City *</label>
                <input
                  id="co-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="co-state" className="label-micro mb-1 block">State *</label>
                <input
                  id="co-state"
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Karnataka"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="co-pin" className="label-micro mb-1 block">Postal Code *</label>
                <input
                  id="co-pin"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="560038"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="co-country" className="label-micro mb-1 block">Country</label>
                <input
                  id="co-country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  className="input-field"
                />
              </div>
            </div>

            {currentUser && (
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-[#525252]">
                <input
                  type="checkbox"
                  checked={saveToProfile}
                  onChange={(e) => setSaveToProfile(e.target.checked)}
                  className="h-4 w-4 accent-black"
                />
                <span>Save these shipping details to my customer profile</span>
              </label>
            )}
          </div>

          {/* 2. Delivery Method */}
          <div className="border border-[#E5E5E5] bg-white p-6">
            <h2 className="flex items-center gap-2.5 border-b border-[#E5E5E5] pb-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
              <span className="flex h-5 w-5 items-center justify-center bg-black text-[10px] text-white">2</span>
              Delivery Method
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  id: 'standard',
                  title: 'Standard Delivery',
                  eta: '3–5 business days',
                  price: cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 'FREE' : formatCurrency(STANDARD_SHIPPING_FEE),
                },
                {
                  id: 'express',
                  title: 'Express Priority Air',
                  eta: '1–2 business days',
                  price: formatCurrency(EXPRESS_SHIPPING_FEE),
                },
              ].map((opt) => {
                const active = deliveryMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryMethod(opt.id)}
                    className={`flex items-center justify-between border p-4 text-left transition-colors ${active ? 'border-2 border-black bg-[#F5F5F5]' : 'border-[#D4D4D4] hover:border-black'
                      }`}
                  >
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.06em] text-black">{opt.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#525252]">{opt.eta}</p>
                    </div>
                    <span className="text-xs font-extrabold text-black">{opt.price}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Loyalty Points Redemption */}
          <div className="border border-[#E5E5E5] bg-white p-6">
            <h2 className="flex items-center gap-2.5 border-b border-[#E5E5E5] pb-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
              <span className="flex h-5 w-5 items-center justify-center bg-black text-[10px] text-white">3</span>
              Loyalty Points Discount
            </h2>

            {currentUser ? (
              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E5E5] bg-[#F5F5F5] p-4">
                  <div className="flex items-center gap-2.5">
                    <Award className="h-5 w-5 text-black" />
                    <div>
                      <p className="text-xs font-bold text-black">
                        Available Balance: {maxPointsAvailable} points ({formatCurrency(maxPointsAvailable)})
                      </p>
                      <p className="text-[11px] text-[#525252]">1 point = ₹1 instant discount</p>
                    </div>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-black">
                    <input
                      type="checkbox"
                      disabled={maxPointsForOrder <= 0}
                      checked={usePoints}
                      onChange={(e) => handleTogglePoints(e.target.checked)}
                      className="h-4 w-4 accent-black"
                    />
                    <span>Apply Points</span>
                  </label>
                </div>

                {usePoints && maxPointsForOrder > 0 && (
                  <div className="mt-3 flex items-center gap-3">
                    <label htmlFor="pts-redeem" className="label-micro shrink-0">Points to Use</label>
                    <input
                      id="pts-redeem"
                      type="number"
                      min={0}
                      max={maxPointsForOrder}
                      value={pointsInput}
                      onChange={(e) =>
                        setPointsInput(
                          Math.min(maxPointsForOrder, Math.max(0, Number(e.target.value) || 0))
                        )
                      }
                      className="input-field max-w-[140px] py-2 text-xs font-bold"
                    />
                    <span className="text-xs font-bold text-[#166534]">
                      −{formatCurrency(effectivePointsUsed)} off
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#525252]">
                Sign in as a customer to redeem loyalty points on this order.
              </p>
            )}
          </div>

          {/* 4. Payment Method */}
          <div className="border border-[#E5E5E5] bg-white p-6">
            <h2 className="flex items-center gap-2.5 border-b border-[#E5E5E5] pb-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
              <span className="flex h-5 w-5 items-center justify-center bg-black text-[10px] text-white">4</span>
              Payment Method
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                { id: 'adidas Wallet', label: 'adidas Wallet', icon: Wallet, sub: currentUser ? formatCurrency(walletBalance) : 'Sign in required' },
                { id: 'Credit / Debit Card', label: 'Credit / Debit Card', icon: CreditCard, sub: 'Visa, Mastercard, RuPay' },
                { id: 'UPI', label: 'UPI Instant Pay', icon: Smartphone, sub: 'GPay, PhonePe, Paytm' },
                { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Banknote, sub: 'Pay upon arrival' },
              ].map((m) => {
                const active = paymentMethod === m.id;
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex items-center gap-3 border p-4 text-left transition-colors ${active ? 'border-2 border-black bg-[#F5F5F5]' : 'border-[#D4D4D4] hover:border-black'
                      }`}
                  >
                    <Icon className="h-5 w-5 shrink-0 text-black" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.06em] text-black">{m.label}</p>
                      <p className="truncate text-[11px] text-[#525252]">{m.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Dynamic payment details */}
            <div className="mt-5">
              {paymentMethod === 'adidas Wallet' && (
                <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-4">
                  {currentUser ? (
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.08em] text-black">
                          Wallet Balance: {formatCurrency(walletBalance)}
                        </p>
                        {walletShortfall > 0 ? (
                          <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                            Short by {formatCurrency(walletShortfall)} to cover this order.
                          </p>
                        ) : (
                          <p className="mt-1 text-xs font-semibold text-[#166534]">
                            Sufficient balance. Remaining after order: {formatCurrency(walletBalance - grandTotal)}
                          </p>
                        )}
                      </div>
                      {walletShortfall > 0 && (
                        <button
                          type="button"
                          onClick={handleQuickWalletTopUp}
                          className="btn-secondary shrink-0 py-2 px-3 text-[10px]"
                        >
                          Quick Top Up
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-[#525252]">Sign in to pay with adidas Wallet.</p>
                      <button
                        type="button"
                        onClick={() => navigateTo('login-user')}
                        className="btn-secondary py-2 px-3 text-[10px]"
                      >
                        Sign In
                      </button>
                    </div>
                  )}
                </div>
              )}

              {paymentMethod === 'Credit / Debit Card' && (
                <div className="grid grid-cols-1 gap-3 border border-[#E5E5E5] bg-[#F5F5F5] p-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label-micro mb-1 block">Name on Card</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="input-field"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label-micro mb-1 block">Card Number (Demo)</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 1111 1111 4242"
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="label-micro mb-1 block">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="09/28"
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="label-micro mb-1 block">CVV</label>
                    <input
                      type="text"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="123"
                      className="input-field font-mono"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'UPI' && (
                <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-4">
                  <label className="label-micro mb-1 block">UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="input-field"
                  />
                </div>
              )}

              {paymentMethod === 'Cash on Delivery' && (
                <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-4 text-xs text-[#525252]">
                  Pay cleanly by cash or card when your order arrives at your doorstep.
                </div>
              )}
            </div>
          </div>

          {formError && (
            <div className="border border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
              {formError}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: ORDER SUMMARY */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 border border-black bg-[#FAFAFA] p-6">
            <h2 className="border-b border-black pb-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
              Order Summary ({cart.reduce((a, i) => a + i.qty, 0)} Items)
            </h2>

            <div className="mt-4 max-h-[340px] space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.key} className="flex gap-3 border-b border-[#E5E5E5] pb-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 border border-[#E5E5E5] bg-[#F2F2F2] object-cover"
                  />
                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-xs font-bold text-black">{item.name}</p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#767677] hover:text-[#991B1B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#767677]">
                      {item.color} &middot; {item.size}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-1.5">
                      <div className="flex items-center border border-[#D4D4D4] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, -1)}
                          className="px-1.5 py-0.5 hover:bg-[#F5F5F5]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-[11px] font-bold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, 1)}
                          className="px-1.5 py-0.5 hover:bg-[#F5F5F5]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-xs font-extrabold text-black">
                        {formatCurrency(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo code */}
            <div className="mt-5 flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (ADIDAS15)"
                className="input-field py-2 text-xs uppercase"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="btn-secondary shrink-0 py-2 px-4 text-[10px]"
              >
                Apply
              </button>
            </div>

            {/* Totals */}
            <div className="mt-5 space-y-2 border-t border-[#E5E5E5] pt-4 text-xs">
              <div className="flex justify-between text-[#525252]">
                <span>Subtotal</span>
                <span className="font-semibold text-black">{formatCurrency(cartSubtotal)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-[#166534]">
                  <span>Promo (ADIDAS15)</span>
                  <span className="font-semibold">−{formatCurrency(promoDiscount)}</span>
                </div>
              )}
              {effectivePointsUsed > 0 && (
                <div className="flex justify-between text-[#166534]">
                  <span>Points Redeemed ({effectivePointsUsed} pts)</span>
                  <span className="font-semibold">−{formatCurrency(effectivePointsUsed)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#525252]">
                <span>Shipping ({deliveryMethod === 'express' ? 'Express' : 'Standard'})</span>
                <span className="font-semibold text-black">
                  {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-black pt-3 text-base font-extrabold text-black">
                <span>Grand Total</span>
                <span>{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            {/* Loyalty Points earn banner */}
            <div
              className={`mt-5 flex items-center gap-2.5 border p-3 text-xs font-semibold ${qualifiesForPoints
                ? 'border-[#166534] bg-[#ECFDF5] text-[#166534]'
                : 'border-[#D4D4D4] bg-white text-[#525252]'
                }`}
            >
              <Award className="h-4 w-4 shrink-0" />
              <span>
                {qualifiesForPoints
                  ? `You will earn +${POINTS_REWARD} loyalty points on this purchase!`
                  : `Add ${formatCurrency(POINTS_THRESHOLD + 1 - cartSubtotal)} more to earn +${POINTS_REWARD} loyalty points.`}
              </span>
            </div>

            <button type="submit" className="btn-primary mt-5 w-full py-4">
              Place Order &middot; {formatCurrency(grandTotal)}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#767677]">
              <ShieldCheck className="h-3.5 w-3.5 text-black" />
              30-day complimentary returns on all orders
            </p>
          </div>
        </div>
      </form>
    </motion.section>
  );
}
