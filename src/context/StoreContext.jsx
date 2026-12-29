import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { CATEGORIES, DEMO_USERS, INITIAL_ORDERS, INITIAL_PRODUCTS, INITIAL_REVIEWS } from '../data/seedData';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  EXPRESS_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  POINTS_REWARD,
  POINTS_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatCurrency,
} from '../utils/format';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  products: 'adidas_store_products_v2',
  reviews: 'adidas_store_reviews_v2',
  cart: 'adidas_store_cart_v2',
  wishlist: 'adidas_store_wishlist_v2',
  orders: 'adidas_store_orders_v3',
  users: 'adidas_store_users_v3',
  session: 'adidas_store_session_v3',
  helpful: 'adidas_store_helpful_v2',
  settings: 'adidas_store_settings_v2',
  promo: 'adidas_store_promo_v2',
  activity: 'adidas_store_activity_v2',
  tickets: 'adidas_store_tickets_v2',
  categories: 'adidas_store_categories_v2',
};

const CATEGORY_LABELS = {
  footwear: 'Footwear',
  'men-tshirts': "Men's T-Shirts",
  'women-tshirts': "Women's T-Shirts",
  jackets: 'Jackets',
};

const DEFAULT_SETTINGS = {
  orderUpdates: true,
  offerAlerts: true,
  pointsAlerts: true,
  defaultDelivery: 'standard',
  reducedMotion: false,
  highContrast: false,
  surfaceTheme: 'white', // 'white' | 'slate' | 'stone'
  textScale: 'standard', // 'compact' | 'standard' | 'comfortable'
  cornerStyle: 'sharp', // 'sharp' | 'subtle'
  twoFactorAuth: false,
  loginAlerts: true,
  personalizedAds: false,
  analyticsSharing: true,
  marketingEmails: true,
  publicProfile: true,
  lowStockThreshold: 10,
  autoApproveReviews: true,
};

const INITIAL_ACTIVITY = [
  {
    id: 'act-seed-1',
    type: 'order',
    actor: 'Elena Gomez',
    message: 'Placed Order ORD-2026-9118 for ₹4,798 (UPI)',
    timestamp: '2026-12-18 14:22',
  },
  {
    id: 'act-seed-2',
    type: 'order',
    actor: 'Alex Rivera',
    message: 'Order ORD-2026-9102 shipped — status updated to In Transit',
    timestamp: '2026-12-16 11:05',
  },
  {
    id: 'act-seed-3',
    type: 'review',
    actor: 'Kenji Watanabe',
    message: 'Published 5-star review on Archive Full-Zip Track Jacket',
    timestamp: '2026-12-06 18:40',
  },
  {
    id: 'act-seed-4',
    type: 'inventory',
    actor: 'Store Administrator',
    message: 'Restocked Ultraboost Light 26 inventory to 28 units',
    timestamp: '2026-12-05 09:15',
  },
  {
    id: 'act-seed-5',
    type: 'user',
    actor: 'Alex Rivera',
    message: 'Topped up ATHLEX Wallet with ₹7,498 via UPI',
    timestamp: '2026-12-04 16:30',
  },
];

function nowStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function readStorage(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or restricted-mode errors so UI never crashes
  }
}

function hydrateUsers(stored) {
  return Array.isArray(stored) ? stored : [];
}

function sanitizeUser(u) {
  if (!u) return null;
  const { password, ...safe } = u;
  return safe;
}

function mapCategoryFromDb(row) {
  return {
    id: row.id,
    label: row.label,
    shortLabel: row.short_label || row.label,
    description: row.description || '',
  };
}

function mapProductFromDb(row, categoriesList = CATEGORIES) {
  const cat = categoriesList.find((c) => c.id === row.category_id);
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category_id,
    categoryLabel: cat?.label || CATEGORY_LABELS[row.category_id] || row.category_id,
    gender: row.gender || 'Unisex',
    price: Number(row.price) || 0,
    originalPrice: row.original_price != null ? Number(row.original_price) : null,
    badge: row.badge || null,
    image: row.image || '/images/shoe-runner.jpg',
    colors: Array.isArray(row.colors) && row.colors.length ? row.colors : [{ name: 'Core Black', hex: '#111111' }],
    sizes: Array.isArray(row.sizes) && row.sizes.length ? row.sizes : ['S', 'M', 'L', 'XL'],
    stock: Number(row.stock ?? 0),
    fit: row.fit || 'True to size',
    material: row.material || '',
    description: row.description || '',
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
  };
}

function mapProductToDb(p) {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    category_id: p.category,
    gender: p.gender || 'Unisex',
    price: Math.max(1, Math.round(Number(p.price) || 1)),
    original_price: p.originalPrice ? Math.round(Number(p.originalPrice)) : null,
    badge: p.badge || null,
    image: p.image,
    colors: Array.isArray(p.colors) ? p.colors : [{ name: 'Core Black', hex: '#111111' }],
    sizes: Array.isArray(p.sizes) ? p.sizes : ['S', 'M', 'L', 'XL'],
    stock: Math.max(0, Math.floor(Number(p.stock ?? 0))),
    fit: p.fit || 'True to size',
    material: p.material || '',
    description: p.description || '',
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
  };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS));
  const [reviews, setReviews] = useState(() => readStorage(STORAGE_KEYS.reviews, INITIAL_REVIEWS));
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.wishlist, ['fw-001', 'jk-001']));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS));
  const [users, setUsers] = useState(() => hydrateUsers(readStorage(STORAGE_KEYS.users, DEMO_USERS)));
  const [sessionId, setSessionId] = useState(() => readStorage(STORAGE_KEYS.session, null));
  const [helpfulVotes, setHelpfulVotes] = useState(() => readStorage(STORAGE_KEYS.helpful, []));
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  }));
  const [appliedPromo, setAppliedPromo] = useState(() => readStorage(STORAGE_KEYS.promo, ''));
  const [activityLog, setActivityLog] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.activity, INITIAL_ACTIVITY);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_ACTIVITY;
  });
  const [supportTickets, setSupportTickets] = useState(() => readStorage(STORAGE_KEYS.tickets, []));
  const [categories, setCategories] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.categories, CATEGORIES);
    return Array.isArray(saved) && saved.length > 0 ? saved : CATEGORIES;
  });

  // Views: 'home' | 'shop' | 'product' | 'wishlist' | 'offers' | 'settings' | 'checkout' | 'order-success' | 'login-user' | 'login-admin' | 'account' | 'admin'
  const [activeView, setActiveView] = useState('home');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Persist slices safely
  useEffect(() => { writeStorage(STORAGE_KEYS.products, products); }, [products]);
  useEffect(() => { writeStorage(STORAGE_KEYS.reviews, reviews); }, [reviews]);
  useEffect(() => { writeStorage(STORAGE_KEYS.cart, cart); }, [cart]);
  useEffect(() => { writeStorage(STORAGE_KEYS.wishlist, wishlist); }, [wishlist]);
  useEffect(() => { writeStorage(STORAGE_KEYS.orders, orders); }, [orders]);
  useEffect(() => { writeStorage(STORAGE_KEYS.users, users); }, [users]);
  useEffect(() => { writeStorage(STORAGE_KEYS.session, sessionId); }, [sessionId]);
  useEffect(() => { writeStorage(STORAGE_KEYS.helpful, helpfulVotes); }, [helpfulVotes]);
  useEffect(() => { writeStorage(STORAGE_KEYS.settings, settings); }, [settings]);
  useEffect(() => { writeStorage(STORAGE_KEYS.promo, appliedPromo); }, [appliedPromo]);
  useEffect(() => { writeStorage(STORAGE_KEYS.activity, activityLog); }, [activityLog]);
  useEffect(() => { writeStorage(STORAGE_KEYS.tickets, supportTickets); }, [supportTickets]);
  useEffect(() => { writeStorage(STORAGE_KEYS.categories, categories); }, [categories]);

  // Initial sync from Supabase for live categories, products & reviews
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;
    (async () => {
      try {
        const [
          { data: catRows, error: catErr },
          { data: prodRows, error: prodErr },
          { data: revRows, error: revErr },
        ] = await Promise.all([
          supabase.from('categories').select('*').order('created_at', { ascending: true }),
          supabase.from('products').select('*').order('created_at', { ascending: false }),
          supabase.from('reviews').select('*').order('created_at', { ascending: false }),
        ]);
        if (cancelled) return;
        const resolvedCats = !catErr && Array.isArray(catRows) && catRows.length > 0
          ? catRows.map(mapCategoryFromDb)
          : null;
        if (resolvedCats) {
          setCategories(resolvedCats);
        }
        if (!prodErr && Array.isArray(prodRows) && prodRows.length > 0) {
          setProducts(prodRows.map((row) => mapProductFromDb(row, resolvedCats || categories)));
        }
        if (!revErr && Array.isArray(revRows)) {
          setReviews(
            revRows.map((r) => ({
              id: r.id,
              productId: r.product_id,
              author: r.author,
              rating: Number(r.rating),
              title: r.title,
              comment: r.comment,
              sizePurchased: r.size_purchased || 'Standard',
              date: r.review_date || (r.created_at || '').slice(0, 10),
              verified: Boolean(r.verified),
              helpful: Number(r.helpful || 0),
              photos: Array.isArray(r.photos) ? r.photos : [],
    status: r.status || 'approved',
            }))
          );
        }
      } catch (err) {
        console.warn('Supabase initial sync skipped:', err?.message || err);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const currentUser = useMemo(() => {
    if (!sessionId) return null;
    const found = users.find((u) => u.id === sessionId);
    return sanitizeUser(found);
  }, [sessionId, users]);

  const logActivity = useCallback((type, message, actorOverride) => {
    const entry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type,
      actor: actorOverride || 'Guest',
      message,
      timestamp: nowStamp(),
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 80));
  }, []);

  const clearActivityLog = useCallback(() => {
    setActivityLog([]);
  }, []);

  const notify = useCallback((message, tone = 'neutral') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Navigation helpers
  const navigateTo = useCallback((view, options = {}) => {
    if (options.category) setActiveCategory(options.category);
    if (options.productId) setSelectedProductId(options.productId);
    let targetView = view;
    if (view === 'login') {
      targetView = options.loginMode === 'admin' ? 'login-admin' : 'login-user';
    }
    setIsSearchOpen(false);
    setIsCartOpen(false);
    setActiveView(targetView);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProduct = useCallback((productId) => {
    setSelectedProductId(productId);
    setIsSearchOpen(false);
    setIsCartOpen(false);
    setActiveView('product');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToCheckout = useCallback(() => {
    setIsCartOpen(false);
    setIsSearchOpen(false);
    setActiveView('checkout');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Cart operations
  const addToCart = useCallback((product, size, colorName, openDrawer = false) => {
    if (!product) return;
    const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ['Standard'];
    const colors = Array.isArray(product.colors) && product.colors.length ? product.colors : [{ name: 'Core Black' }];
    const chosenSize = size || sizes[0];
    const chosenColor = colorName || colors[0]?.name || 'Standard';
    const key = `${product.id}__${chosenSize}__${chosenColor}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: Math.min(item.qty + 1, Math.max(1, product.stock || 99)) } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          price: Number(product.price) || 0,
          image: product.image,
          categoryLabel: product.categoryLabel || 'Apparel',
          size: chosenSize,
          color: chosenColor,
          qty: 1,
        },
      ];
    });

    notify(`Added ${product.name} (${chosenSize}) to bag`, 'success');
    if (openDrawer) setIsCartOpen(true);
  }, [notify]);

  const updateCartQty = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    notify('Item removed from bag', 'neutral');
  }, [notify]);

  const clearCart = useCallback(() => setCart([]), []);

  // Wishlist
  const toggleWishlist = useCallback((productId, productName) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        notify(`Removed ${productName || 'item'} from wishlist`, 'neutral');
        return prev.filter((id) => id !== productId);
      }
      notify(`Saved ${productName || 'item'} to wishlist`, 'success');
      return [...prev, productId];
    });
  }, [notify]);

  const clearWishlist = useCallback(() => {
    setWishlist([]);
    notify('Wishlist cleared', 'neutral');
  }, [notify]);

  // Settings & Appearance
  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    logActivity('system', `Updated store preferences (${Object.keys(patch).join(', ')})`, currentUser?.name || 'Visitor');
    notify('Settings updated', 'success');
  }, [notify, logActivity, currentUser]);

  // Promo codes
  const applyPromoCode = useCallback((code) => {
    const clean = (code || '').trim().toUpperCase();
    if (clean === 'ADIDAS15') {
      setAppliedPromo('ADIDAS15');
      logActivity('system', 'Applied promo code ADIDAS15 (15% off)', currentUser?.name || 'Visitor');
      notify('Offer code ADIDAS15 applied — 15% off at checkout!', 'success');
      return { ok: true, code: 'ADIDAS15' };
    }
    if (clean === 'WELCOME500') {
      setAppliedPromo('WELCOME500');
      logActivity('system', 'Applied promo code WELCOME500 (₹500 off)', currentUser?.name || 'Visitor');
      notify('Offer code WELCOME500 applied — ₹500 off orders above ₹2,500!', 'success');
      return { ok: true, code: 'WELCOME500' };
    }
    return { ok: false, error: 'Invalid code. Active codes: ADIDAS15, WELCOME500' };
  }, [notify, logActivity, currentUser]);

  const clearPromoCode = useCallback(() => {
    setAppliedPromo('');
    notify('Promo code removed', 'neutral');
  }, [notify]);

  // Reset demo data
  const resetDemoData = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setReviews(INITIAL_REVIEWS);
    setCart([]);
    setWishlist(['fw-001', 'jk-001']);
    setOrders(INITIAL_ORDERS);
    setUsers(DEMO_USERS);
    setSessionId(null);
    setHelpfulVotes([]);
    setSettings(DEFAULT_SETTINGS);
    setAppliedPromo('');
    setLastOrder(null);
    setActivityLog([
      {
        id: `act-reset-${Date.now()}`,
        type: 'system',
        actor: currentUser?.name || 'Visitor',
        message: 'Storefront demo data reset to defaults',
        timestamp: nowStamp(),
      },
    ]);
    setActiveView('home');
    notify('Storefront demo data reset to defaults', 'neutral');
  }, [notify, currentUser]);

  // Profile update
  const updateProfile = useCallback((patch) => {
    if (!sessionId) return { ok: false, error: 'Please sign in first.' };
    setUsers((prev) =>
      prev.map((u) =>
        u.id === sessionId
          ? {
            ...u,
            name: patch.name !== undefined ? patch.name.trim() || u.name : u.name,
            phone: patch.phone !== undefined ? patch.phone.trim() : u.phone,
            dob: patch.dob !== undefined ? patch.dob : u.dob,
            gender: patch.gender !== undefined ? patch.gender : u.gender,
            shoeSize: patch.shoeSize !== undefined ? patch.shoeSize : u.shoeSize,
            apparelSize: patch.apparelSize !== undefined ? patch.apparelSize : u.apparelSize,
            address: patch.address !== undefined ? patch.address.trim() : u.address,
            city: patch.city !== undefined ? patch.city.trim() : u.city,
            state: patch.state !== undefined ? patch.state.trim() : u.state,
            postalCode: patch.postalCode !== undefined ? patch.postalCode.trim() : u.postalCode,
            country: patch.country !== undefined ? patch.country.trim() : u.country,
          }
          : u
      )
    );
    logActivity('user', 'Updated profile and shipping details', currentUser?.name || 'Customer');
    notify('Profile details saved successfully', 'success');
    return { ok: true };
  }, [sessionId, notify, logActivity, currentUser]);

  // Wallet top-up
  const topUpWallet = useCallback((amount, sourceLabel = 'UPI / Bank Transfer') => {
    const val = Math.floor(Number(amount));
    if (!sessionId) return { ok: false, error: 'Sign in to add funds to your ATHLEX Wallet.' };
    if (!val || val <= 0) return { ok: false, error: 'Enter a valid amount greater than ₹0.' };
    const entry = {
      id: `wl-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      description: `Wallet top-up via ${sourceLabel}`,
      amount: val,
      type: 'credit',
    };
    setUsers((prev) =>
      prev.map((u) =>
        u.id === sessionId
          ? {
            ...u,
            walletBalance: (u.walletBalance || 0) + val,
            walletHistory: [entry, ...(u.walletHistory || [])],
          }
          : u
      )
    );
    logActivity('user', `Topped up ATHLEX Wallet by ${formatCurrency(val)} via ${sourceLabel}`, currentUser?.name || 'Customer');
    notify(`Added ${formatCurrency(val)} to ATHLEX Wallet`, 'success');
    return { ok: true };
  }, [sessionId, notify, logActivity, currentUser]);

  // Admin point management
  const adjustUserPoints = useCallback((userId, delta, reason = 'Admin adjustment') => {
    const change = Math.trunc(Number(delta));
    if (!change) return;
    const entry = {
      id: `pt-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      description: reason,
      amount: Math.abs(change),
      type: change > 0 ? 'earned' : 'redeemed',
    };
    let targetName = 'Customer';
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        targetName = u.name;
        return {
          ...u,
          points: Math.max(0, (u.points || 0) + change),
          pointsHistory: [entry, ...(u.pointsHistory || [])],
        };
      })
    );
    logActivity('user', `Adjusted ${targetName}'s loyalty points (${change > 0 ? `+${change}` : change} pts): ${reason}`, currentUser?.name || 'Admin');
    notify(`Points updated (${change > 0 ? `+${change}` : change} pts)`, 'success');
  }, [notify, logActivity, currentUser]);

  // Place Order
  const placeOrder = useCallback((payload) => {
    const {
      shippingInfo,
      promoDiscount = 0,
      pointsToRedeem = 0,
      deliveryMethod = 'standard',
      paymentMethod = 'Credit / Debit Card',
    } = payload;

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    if (subtotal <= 0) return { ok: false, error: 'Your shopping bag is empty.' };

    const safePromo = Math.min(subtotal, Math.max(0, Math.round(promoDiscount)));
    const maxRedeemable = currentUser
      ? Math.min(currentUser.points || 0, Math.max(0, subtotal - safePromo))
      : 0;
    const safePointsUsed = Math.max(0, Math.min(maxRedeemable, Math.floor(Number(pointsToRedeem) || 0)));

    const shippingFee =
      deliveryMethod === 'express'
        ? EXPRESS_SHIPPING_FEE
        : subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : STANDARD_SHIPPING_FEE;

    const total = Math.max(0, subtotal - safePromo - safePointsUsed + shippingFee);
    const pointsEarned = subtotal > POINTS_THRESHOLD ? POINTS_REWARD : 0;

    if (paymentMethod === 'adidas Wallet') {
      if (!currentUser) {
        return { ok: false, error: 'Please sign in to pay with your ATHLEX Wallet.' };
      }
      if ((currentUser.walletBalance || 0) < total) {
        return {
          ok: false,
          error: `Insufficient wallet balance (${formatCurrency(currentUser.walletBalance || 0)}). Top up your wallet or select another payment method.`,
        };
      }
    }

    const orderId = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date().toISOString().slice(0, 10);
    const fullAddress = [
      shippingInfo.address,
      shippingInfo.city,
      shippingInfo.state,
      shippingInfo.postalCode,
      shippingInfo.country,
    ]
      .filter(Boolean)
      .join(', ');

    const newOrder = {
      id: orderId,
      customerEmail: shippingInfo.email || currentUser?.email || 'guest@example.com',
      customerName: shippingInfo.fullName || currentUser?.name || 'Guest Customer',
      date: today,
      status: 'Processing',
      subtotal,
      discount: safePromo,
      pointsUsed: safePointsUsed,
      pointsEarned,
      shippingFee,
      deliveryMethod,
      paymentMethod,
      total,
      shippingAddress: fullAddress,
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        size: item.size,
        color: item.color,
        qty: item.qty,
        price: item.price,
      })),
    };

    if (sessionId) {
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== sessionId) return u;
          let updatedPoints = u.points || 0;
          const nextPointsHistory = [...(u.pointsHistory || [])];
          if (safePointsUsed > 0) {
            updatedPoints = Math.max(0, updatedPoints - safePointsUsed);
            nextPointsHistory.unshift({
              id: `pt-use-${Date.now()}`,
              date: today,
              description: `Redeemed on Order ${orderId}`,
              amount: safePointsUsed,
              type: 'redeemed',
            });
          }
          if (pointsEarned > 0) {
            updatedPoints += pointsEarned;
            nextPointsHistory.unshift({
              id: `pt-earn-${Date.now() + 1}`,
              date: today,
              description: `Earned from Order ${orderId} (above ${formatCurrency(POINTS_THRESHOLD)})`,
              amount: pointsEarned,
              type: 'earned',
            });
          }

          let updatedWallet = u.walletBalance || 0;
          const nextWalletHistory = [...(u.walletHistory || [])];
          if (paymentMethod === 'adidas Wallet') {
            updatedWallet = Math.max(0, updatedWallet - total);
            nextWalletHistory.unshift({
              id: `wl-pay-${Date.now()}`,
              date: today,
              description: `Payment for Order ${orderId}`,
              amount: total,
              type: 'debit',
            });
          }

          return {
            ...u,
            points: updatedPoints,
            pointsHistory: nextPointsHistory,
            walletBalance: updatedWallet,
            walletHistory: nextWalletHistory,
          };
        })
      );
    }

    setOrders((prev) => [newOrder, ...prev]);
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('orders')
        .insert({
          id: newOrder.id,
          user_id: sessionId || null,
          customer_email: newOrder.customerEmail,
          customer_name: newOrder.customerName,
          status: newOrder.status,
          subtotal: newOrder.subtotal,
          discount: newOrder.discount,
          points_used: newOrder.pointsUsed,
          points_earned: newOrder.pointsEarned,
          shipping_fee: newOrder.shippingFee,
          delivery_method: newOrder.deliveryMethod,
          payment_method: newOrder.paymentMethod,
          total: newOrder.total,
          shipping_address: newOrder.shippingAddress,
          order_date: newOrder.date,
        })
        .then(async ({ error }) => {
          if (error) {
            console.warn('Supabase order insert skipped:', error.message);
            return;
          }
          if (newOrder.items.length > 0) {
            await supabase.from('order_items').insert(
              newOrder.items.map((it) => ({
                order_id: newOrder.id,
                product_id: it.productId,
                name: it.name,
                size: it.size,
                color: it.color || 'Standard',
                qty: it.qty,
                price: it.price,
              }))
            );
          }
        });
    }
    setProducts((prev) =>
      prev.map((prod) => {
        const boughtQty = cart
          .filter((c) => c.productId === prod.id)
          .reduce((acc, c) => acc + c.qty, 0);
        return boughtQty > 0 ? { ...prod, stock: Math.max(0, prod.stock - boughtQty) } : prod;
      })
    );
    clearCart();
    setAppliedPromo('');
    setLastOrder(newOrder);
    setActiveView('order-success');
    logActivity('order', `Placed Order ${orderId} for ${formatCurrency(total)} (${paymentMethod})`, newOrder.customerName);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(
      pointsEarned > 0
        ? `Order ${orderId} confirmed — you earned +${pointsEarned} loyalty points!`
        : `Order ${orderId} confirmed`,
      'success'
    );
    return { ok: true, order: newOrder };
  }, [cart, currentUser, sessionId, clearCart, notify, logActivity]);

  // Reviews (synced to Supabase when configured)
  const addReview = useCallback((payload) => {
    const newReview = {
      id: `rev-${Date.now()}`,
      productId: payload.productId,
      author: payload.author.trim() || currentUser?.name || 'Verified Customer',
      rating: Number(payload.rating),
      title: payload.title.trim(),
      comment: payload.comment.trim(),
      sizePurchased: payload.sizePurchased || 'Standard',
      date: new Date().toISOString().slice(0, 10),
      verified: Boolean(currentUser),
      helpful: 0,
      photos: Array.isArray(payload.photos) ? payload.photos : [],
      status: settings?.autoApproveReviews === false ? 'hidden' : 'approved',
    };
    setReviews((prev) => [newReview, ...prev]);
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('reviews')
        .insert({
          id: newReview.id,
          product_id: newReview.productId,
          user_id: currentUser?.id || null,
          author: newReview.author,
          rating: newReview.rating,
          title: newReview.title,
          comment: newReview.comment,
          size_purchased: newReview.sizePurchased,
          review_date: newReview.date,
          verified: newReview.verified,
          helpful: 0,
          status: newReview.status,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase review insert skipped:', error.message);
        });
    }
    logActivity('review', `Published ${newReview.rating}-star review: "${newReview.title}"`, newReview.author);
    notify(
      newReview.status === 'hidden'
        ? 'Review submitted — awaiting administrator approval'
        : 'Review published — thank you for sharing feedback',
      'success'
    );
    return newReview;
  }, [currentUser, settings?.autoApproveReviews, notify, logActivity]);

  const toggleHelpful = useCallback((reviewId) => {
    setHelpfulVotes((prevVotes) => {
      const alreadyVoted = prevVotes.includes(reviewId);
      setReviews((prevReviews) =>
        prevReviews.map((rev) => {
          if (rev.id !== reviewId) return rev;
          const nextHelpful = Math.max(0, rev.helpful + (alreadyVoted ? -1 : 1));
          if (isSupabaseConfigured && supabase) {
            supabase
              .from('reviews')
              .update({ helpful: nextHelpful })
              .eq('id', reviewId)
              .then(({ error }) => {
                if (error) console.warn('Supabase helpful vote sync skipped:', error.message);
              });
          }
          return { ...rev, helpful: nextHelpful };
        })
      );
      return alreadyVoted
        ? prevVotes.filter((id) => id !== reviewId)
        : [...prevVotes, reviewId];
    });
  }, []);

  const deleteReview = useCallback(async (reviewId) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId)
        .select('id');

      if (error) {
        console.error('Supabase review delete failed:', error);
        notify(`Could not delete review: ${error.message}`, 'neutral');
        return { ok: false, error: error.message };
      }
      if (!Array.isArray(data) || data.length === 0) {
        notify('Delete blocked by Supabase RLS policy. Verify your admin role in public.profiles.', 'neutral');
        return { ok: false, error: 'Review was not deleted from database (RLS blocked).' };
      }
    }
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    logActivity('review', `Removed review ${reviewId}`, currentUser?.name || 'Admin');
    notify('Review permanently deleted', 'success');
    return { ok: true };
  }, [notify, logActivity, currentUser]);

  const toggleReviewStatus = useCallback(async (reviewId) => {
    const existing = reviews.find((r) => r.id === reviewId);
    if (!existing) return { ok: false, error: 'Review not found.' };
    const nextStatus = existing.status === 'approved' ? 'hidden' : 'approved';

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('reviews')
        .update({ status: nextStatus })
        .eq('id', reviewId)
        .select('id, status');

      if (error) {
        console.error('Supabase review status update failed:', error);
        notify(`Could not update review: ${error.message}`, 'neutral');
        return { ok: false, error: error.message };
      }
      if (!Array.isArray(data) || data.length === 0) {
        notify('Update blocked by Supabase RLS policy. Verify your admin role in public.profiles.', 'neutral');
        return { ok: false, error: 'Review status was not updated in database (RLS blocked).' };
      }
    }

    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, status: nextStatus } : r))
    );
    logActivity('review', `Toggled review visibility (${reviewId} → ${nextStatus})`, currentUser?.name || 'Admin');
    notify(`Review marked as ${nextStatus}`, 'success');
    return { ok: true };
  }, [reviews, notify, logActivity, currentUser]);

  // Auth (Supabase Auth when configured, with local fallback if unconfigured)
  const fetchProfile = useCallback(async (userId) => {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error || !data) return null;
    return {
      id: data.id,
      name: data.name || data.email,
      email: data.email,
      role: data.role || 'user',
      tier: data.tier || (data.role === 'admin' ? 'Global Operations' : 'ATHLEX Club Member'),
      memberSince: data.member_since || '2026',
      phone: data.phone || '',
      dob: data.dob || '',
      gender: data.gender || 'Prefer not to say',
      shoeSize: data.shoe_size || 'UK 9',
      apparelSize: data.apparel_size || 'M',
      address: data.address || '',
      city: data.city || '',
      state: data.state || '',
      postalCode: data.postal_code || '',
      country: data.country || 'India',
      points: typeof data.points === 'number' ? data.points : 0,
      walletBalance: typeof data.wallet_balance === 'number' ? data.wallet_balance : 0,
      pointsHistory: [],
      walletHistory: [],
    };
  }, []);

  // Restore active Supabase Auth session & listen for verification / recovery links
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let mounted = true;
    const syncUser = async (user) => {
      if (!user) return;
      const profile = await fetchProfile(user.id);
      if (!mounted || !profile) return;
      setUsers((prev) => [profile, ...prev.filter((u) => u.id !== profile.id)]);
      setSessionId(profile.id);
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) syncUser(data.session.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') && session?.user) {
        syncUser(session.user);
      } else if (event === 'PASSWORD_RECOVERY') {
        notify('Email verified — please enter your new password in Settings → Privacy & Security.', 'success');
        if (session?.user) syncUser(session.user);
        setActiveView('account');
      } else if (event === 'SIGNED_OUT') {
        setSessionId(null);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [fetchProfile, notify]);

  const login = useCallback(async (email, password, expectedRole) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = password || '';
    if (!cleanEmail || !cleanPass) {
      return { ok: false, error: 'Please enter both your email address and password.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPass,
      });
      if (error) {
        return { ok: false, error: error.message };
      }

      const profile = await fetchProfile(data.user.id);
      if (!profile) {
        await supabase.auth.signOut();
        return {
          ok: false,
          error: 'Profile row not found or access denied. Check public.profiles grants in Supabase.',
        };
      }

      if (expectedRole && profile.role !== expectedRole) {
        await supabase.auth.signOut();
        return {
          ok: false,
          error:
            expectedRole === 'admin'
              ? 'This account does not have administrator privileges. Promote role = \'admin\' in public.profiles.'
              : 'This is an administrator account. Please sign in on the Admin Login page.',
        };
      }

      setUsers((prev) => [profile, ...prev.filter((u) => u.id !== profile.id)]);
      setSessionId(profile.id);
      logActivity('user', `${profile.role === 'admin' ? 'Administrator' : 'Customer'} signed in`, profile.name);
      notify(`Signed in as ${profile.name}`, 'success');
      setActiveView(profile.role === 'admin' ? 'admin' : 'account');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      return { ok: true, user: profile };
    }

    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === cleanPass
    );
    if (!found) {
      return {
        ok: false,
        error:
          expectedRole === 'admin'
            ? 'Invalid administrator email or password.'
            : 'Invalid email or password. Please check your credentials or sign up.',
      };
    }
    if (expectedRole && found.role !== expectedRole) {
      return {
        ok: false,
        error:
          expectedRole === 'admin'
            ? 'This account is a customer account. Please use the Customer Login page.'
            : 'This is an administrator account. Please sign in on the Admin Login page.',
      };
    }
    setSessionId(found.id);
    logActivity('user', `${found.role === 'admin' ? 'Administrator' : 'Customer'} signed in`, found.name);
    notify(`Signed in as ${found.name}`, 'success');
    setActiveView(found.role === 'admin' ? 'admin' : 'account');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    return { ok: true, user: sanitizeUser(found) };
  }, [users, fetchProfile, notify, logActivity]);

  const register = useCallback(async (name, email, password, extraProfile = {}) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim();
    if (!cleanName) return { ok: false, error: 'Please enter your full name.' };
    if (!cleanEmail.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
    if ((password || '').length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    if (isSupabaseConfigured && supabase) {
      const emailRedirectTo =
        typeof window !== 'undefined' ? window.location.origin : undefined;
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo,
          data: { name: cleanName, phone: extraProfile.phone || '' },
        },
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      // Supabase returns an empty identities array when email is already registered
      if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          ok: false,
          error: 'An account with this email already exists. Please sign in or use Forgot password.',
        };
      }
      if (!data.session) {
        logActivity('user', `Verification email requested for ${cleanEmail}`, cleanName);
        notify(`Verification email sent to ${cleanEmail}. Check your inbox & spam folder.`, 'success');
        return { ok: true, needsConfirmation: true, email: cleanEmail };
      }
      const profile = await fetchProfile(data.user.id);
      if (profile) {
        setUsers((prev) => [profile, ...prev.filter((u) => u.id !== profile.id)]);
        setSessionId(profile.id);
      }
      logActivity('user', `New customer signed up (${cleanEmail})`, cleanName);
      notify(`Welcome, ${cleanName}! ₹5,000 added to your ATHLEX Wallet.`, 'success');
      setActiveView('account');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      return { ok: true, user: profile };
    }

    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const today = new Date().toISOString().slice(0, 10);
    const newUser = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      role: 'user',
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      tier: 'ATHLEX Club Member',
      phone: extraProfile.phone || '',
      dob: extraProfile.dob || '',
      gender: extraProfile.gender || 'Prefer not to say',
      shoeSize: extraProfile.shoeSize || 'UK 9',
      apparelSize: extraProfile.apparelSize || 'M',
      address: extraProfile.address || '',
      city: extraProfile.city || '',
      state: extraProfile.state || '',
      postalCode: extraProfile.postalCode || '',
      country: extraProfile.country || 'India',
      points: 0,
      walletBalance: 5000,
      pointsHistory: [],
      walletHistory: [
        {
          id: `wl-welcome-${Date.now()}`,
          date: today,
          description: 'Welcome ATHLEX Wallet starter balance',
          amount: 5000,
          type: 'credit',
        },
      ],
    };
    setUsers((prev) => [...prev, newUser]);
    setSessionId(newUser.id);
    logActivity('user', `New customer registered (${newUser.email}) — ₹5,000 starter wallet issued`, newUser.name);
    notify(`Welcome, ${newUser.name}! ₹5,000 added to your ATHLEX Wallet.`, 'success');
    setActiveView('account');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    return { ok: true, user: sanitizeUser(newUser) };
  }, [users, fetchProfile, notify, logActivity]);

  const logout = useCallback(async () => {
    const actor = currentUser?.name || 'User';
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    logActivity('user', 'Signed out', actor);
    setSessionId(null);
    notify('You have been signed out', 'neutral');
    setActiveView('home');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [notify, logActivity, currentUser]);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    if (!sessionId) return { ok: false, error: 'Please sign in first.' };
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { ok: false, error: error.message };
      logActivity('user', 'Changed account password', currentUser?.name || 'User');
      notify('Password updated successfully', 'success');
      return { ok: true };
    }
    const account = users.find((u) => u.id === sessionId);
    if (!account) return { ok: false, error: 'Account not found.' };
    if (account.password !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (currentPassword === newPassword) {
      return { ok: false, error: 'New password must be different from your current password.' };
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === sessionId ? { ...u, password: newPassword } : u))
    );
    logActivity('user', 'Changed account password', account.name);
    notify('Password updated successfully', 'success');
    return { ok: true };
  }, [sessionId, users, currentUser, logActivity, notify]);

  const resendVerificationEmail = useCallback(async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase is not configured.' };
    }
    const emailRedirectTo =
      typeof window !== 'undefined' ? window.location.origin : undefined;
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: cleanEmail,
      options: { emailRedirectTo },
    });
    if (error) return { ok: false, error: error.message };
    notify(`Verification email resent to ${cleanEmail}`, 'success');
    return { ok: true };
  }, [notify]);

  const requestPasswordReset = useCallback(async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (isSupabaseConfigured && supabase) {
      const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo,
      });
      if (error) return { ok: false, error: error.message };
      logActivity('user', `Password reset link requested (${cleanEmail})`, cleanEmail);
      notify(`Password reset link sent to ${cleanEmail}`, 'success');
      return { ok: true };
    }
    notify(`Password reset instructions sent to ${cleanEmail}`, 'success');
    return { ok: true };
  }, [logActivity, notify]);

  const submitSupportTicket = useCallback(({ subject, category, message }) => {
    if (!subject?.trim() || !message?.trim()) {
      return { ok: false, error: 'Please complete both the subject and message.' };
    }
    const ticket = {
      id: `SUP-${Math.floor(1000 + Math.random() * 9000)}`,
      author: currentUser?.name || 'Visitor',
      email: currentUser?.email || 'guest@example.com',
      role: currentUser?.role || 'guest',
      category: category || 'General',
      subject: subject.trim(),
      message: message.trim(),
      status: 'Open',
      date: nowStamp(),
    };
    setSupportTickets((prev) => [ticket, ...prev]);
    logActivity('system', `Submitted support ticket ${ticket.id}: "${ticket.subject}"`, ticket.author);
    notify(`Support ticket ${ticket.id} submitted`, 'success');
    return { ok: true, ticket };
  }, [currentUser, logActivity, notify]);

  const deleteMyAccount = useCallback(() => {
    if (!sessionId) return { ok: false, error: 'No active session.' };
    const account = users.find((u) => u.id === sessionId);
    if (!account) return { ok: false, error: 'Account not found.' };
    if (account.role === 'admin') {
      return { ok: false, error: 'Primary administrator account cannot be deleted.' };
    }
    setUsers((prev) => prev.filter((u) => u.id !== sessionId));
    setSessionId(null);
    setActiveView('home');
    logActivity('user', `Deleted customer account (${account.email})`, account.name);
    notify('Your account has been permanently removed', 'neutral');
    return { ok: true };
  }, [sessionId, users, logActivity, notify]);

  const getCategoryLabel = useCallback(
    (catId) => {
      const found = categories.find((c) => c.id === catId);
      return found?.label || CATEGORY_LABELS[catId] || catId;
    },
    [categories]
  );

  const addCategory = useCallback(
    (label, description = '') => {
      const cleanLabel = (label || '').trim();
      if (!cleanLabel) return { ok: false, error: 'Please enter a category name.' };
      const slug = cleanLabel
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      if (!slug) return { ok: false, error: 'Please use letters or numbers for the category name.' };
      if (categories.some((c) => c.id === slug || c.label.toLowerCase() === cleanLabel.toLowerCase())) {
        return { ok: false, error: 'A category with that name already exists.' };
      }
      const next = {
        id: slug,
        label: cleanLabel,
        shortLabel: cleanLabel.length > 14 ? cleanLabel.slice(0, 14).trim() : cleanLabel,
        description: (description || '').trim() || `${cleanLabel} collection curated for performance and everyday wear.`,
      };
      setCategories((prev) => [...prev, next]);
      if (isSupabaseConfigured && supabase) {
        supabase
          .from('categories')
          .insert({
            id: next.id,
            label: next.label,
            short_label: next.shortLabel,
            description: next.description,
            is_default: false,
          })
          .then(({ error }) => {
            if (error) {
              console.error('Supabase insert category failed:', error);
              notify(`Saved locally, DB sync error: ${error.message}`, 'neutral');
            }
          });
      }
      logActivity('inventory', `Added new category "${next.label}"`, currentUser?.name || 'Admin');
      notify(`Category "${next.label}" added`, 'success');
      return { ok: true, category: next };
    },
    [categories, logActivity, notify, currentUser]
  );

  const deleteCategory = useCallback(
    (catId) => {
      if (['all', 'footwear', 'men-tshirts', 'women-tshirts', 'jackets'].includes(catId)) {
        return { ok: false, error: 'Default store categories cannot be removed.' };
      }
      const usedCount = products.filter((p) => p.category === catId).length;
      if (usedCount > 0) {
        return { ok: false, error: `Move the ${usedCount} product(s) out of this category before deleting it.` };
      }
      const target = categories.find((c) => c.id === catId);
      setCategories((prev) => prev.filter((c) => c.id !== catId));
      if (isSupabaseConfigured && supabase) {
        supabase
          .from('categories')
          .delete()
          .eq('id', catId)
          .then(({ error }) => {
            if (error) console.error('Supabase delete category failed:', error);
          });
      }
      logActivity('inventory', `Removed custom category "${target?.label || catId}"`, currentUser?.name || 'Admin');
      notify('Category removed', 'neutral');
      return { ok: true };
    },
    [categories, products, logActivity, notify, currentUser]
  );

  // Admin inventory & product CRUD (persisted to Supabase + local state)
  const addProduct = useCallback(async (data) => {
    const defaultSizes =
      data.category === 'footwear'
        ? ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11']
        : ['XS', 'S', 'M', 'L', 'XL'];
    const defaultImages = {
      footwear: '/images/shoe-runner.jpg',
      'men-tshirts': '/images/tee-men-black.jpg',
      'women-tshirts': '/images/tee-women-stone.jpg',
      jackets: '/images/jacket-track.jpg',
    };
    const newProduct = {
      id: `prd-${Date.now()}`,
      sku: data.sku?.trim() || `ADI-${Math.floor(1000 + Math.random() * 9000)}`,
      name: data.name.trim(),
      category: data.category,
      categoryLabel: getCategoryLabel(data.category),
      gender: data.gender || 'Unisex',
      price: Number(data.price),
      originalPrice: data.originalPrice ? Number(data.originalPrice) : null,
      badge: data.badge || null,
      image: data.image?.trim() || defaultImages[data.category] || '/images/shoe-runner.jpg',
      colors: [{ name: data.colorName || 'Core Black', hex: data.colorHex || '#111111' }],
      sizes: defaultSizes,
      stock: Math.max(0, Number(data.stock ?? 20)),
      fit: data.fit || 'True to size',
      material: data.material || 'Engineered performance blend',
      description: data.description || 'Crafted with minimal seams and dependable daily durability.',
      highlights: ['Clean monochrome finish', 'Breathable performance construction', 'Reinforced seam tailoring'],
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('products').insert(mapProductToDb(newProduct));
      if (error) {
        console.error('Supabase insert product failed:', error);
        notify(`Database error: ${error.message}`, 'neutral');
        return { ok: false, error: error.message };
      }
    }

    setProducts((prev) => [newProduct, ...prev]);
    logActivity('inventory', `Added product "${newProduct.name}" (${newProduct.categoryLabel}, ${newProduct.stock} units)`, currentUser?.name || 'Admin');
    notify(
      isSupabaseConfigured
        ? `Product "${newProduct.name}" saved to Supabase`
        : `Product "${newProduct.name}" added to catalog`,
      'success'
    );
    return { ok: true, product: newProduct };
  }, [notify, logActivity, currentUser, getCategoryLabel]);

  const updateProduct = useCallback(async (id, patch) => {
    const existing = products.find((p) => p.id === id);
    if (!existing) return { ok: false, error: 'Product not found.' };
    const nextCat = patch.category || existing.category;
    const updatedProduct = {
      ...existing,
      ...patch,
      price: patch.price !== undefined ? Math.max(1, Number(patch.price)) : existing.price,
      originalPrice:
        patch.originalPrice === '' || patch.originalPrice === null
          ? null
          : patch.originalPrice !== undefined
            ? Number(patch.originalPrice)
            : existing.originalPrice,
      stock: patch.stock !== undefined ? Math.max(0, Math.floor(Number(patch.stock))) : existing.stock,
      category: nextCat,
      categoryLabel: getCategoryLabel(nextCat),
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('products')
        .update(mapProductToDb(updatedProduct))
        .eq('id', id);
      if (error) {
        console.error('Supabase update product failed:', error);
        notify(`Database error: ${error.message}`, 'neutral');
        return { ok: false, error: error.message };
      }
    }

    setProducts((prev) => prev.map((p) => (p.id === id ? updatedProduct : p)));
    logActivity('inventory', `Updated product "${updatedProduct.name}"`, currentUser?.name || 'Admin');
    notify('Product details updated', 'success');
    return { ok: true, product: updatedProduct };
  }, [products, notify, logActivity, currentUser, getCategoryLabel]);

  const adjustStock = useCallback((productId, delta) => {
    const change = Math.trunc(Number(delta));
    if (!change) return;
    let info = '';
    let nextVal = null;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const next = Math.max(0, p.stock + change);
        nextVal = next;
        info = `${p.name}: ${p.stock} → ${next} units`;
        return { ...p, stock: next };
      })
    );
    if (nextVal !== null && isSupabaseConfigured && supabase) {
      supabase
        .from('products')
        .update({ stock: nextVal })
        .eq('id', productId)
        .then(({ error }) => {
          if (error) console.error('Supabase stock sync failed:', error);
        });
    }
    if (info) {
      logActivity('inventory', `Stock adjusted (${change > 0 ? `+${change}` : change}) — ${info}`, currentUser?.name || 'Admin');
      notify(`Stock updated (${info})`, 'success');
    }
  }, [notify, logActivity, currentUser]);

  const setProductStock = useCallback((productId, value) => {
    const parsed = Math.max(0, Math.floor(Number(value) || 0));
    let info = '';
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        info = `${p.name} set to ${parsed} units`;
        return { ...p, stock: parsed };
      })
    );
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('products')
        .update({ stock: parsed })
        .eq('id', productId)
        .then(({ error }) => {
          if (error) console.error('Supabase stock set failed:', error);
        });
    }
    if (info) {
      logActivity('inventory', `Inventory count updated — ${info}`, currentUser?.name || 'Admin');
    }
  }, [logActivity, currentUser]);

  const setProductCategory = useCallback((productId, category) => {
    const label = getCategoryLabel(category);
    if (!label) return;
    let name = '';
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        name = p.name;
        return { ...p, category, categoryLabel: label };
      })
    );
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('products')
        .update({ category_id: category })
        .eq('id', productId)
        .then(({ error }) => {
          if (error) console.error('Supabase category update failed:', error);
        });
    }
    if (name) {
      logActivity('inventory', `Recategorized "${name}" to ${label}`, currentUser?.name || 'Admin');
      notify(`Moved "${name}" to ${label}`, 'success');
    }
  }, [notify, logActivity, currentUser, getCategoryLabel]);

  const deleteProduct = useCallback(async (id) => {
    const target = products.find((p) => p.id === id);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        console.error('Supabase delete product failed:', error);
        notify(`Database error: ${error.message}`, 'neutral');
        return { ok: false, error: error.message };
      }
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.productId !== id));
    setWishlist((prev) => prev.filter((w) => w !== id));
    logActivity('inventory', `Removed product "${target?.name || id}" from catalog`, currentUser?.name || 'Admin');
    notify('Product removed from inventory', 'neutral');
    return { ok: true };
  }, [products, notify, logActivity, currentUser]);

  const updateOrderStatus = useCallback((orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    logActivity('order', `Order ${orderId} status changed to ${status}`, currentUser?.name || 'Admin');
    notify(`Order ${orderId} marked as ${status}`, 'success');
  }, [notify, logActivity, currentUser]);

  // Derived helpers
  const getProductRating = useCallback(
    (productId) => {
      const relevant = reviews.filter((r) => r.productId === productId && r.status === 'approved');
      if (relevant.length === 0) return { avg: 0, count: 0 };
      const sum = relevant.reduce((acc, r) => acc + r.rating, 0);
      return { avg: Number((sum / relevant.length).toFixed(1)), count: relevant.length };
    },
    [reviews]
  );

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((acc, item) => acc + item.price * item.qty, 0), [cart]);
  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );
  const customerAccounts = useMemo(
    () => users.filter((u) => u.role === 'user').map(sanitizeUser),
    [users]
  );

  const value = {
    products,
    categories,
    addCategory,
    deleteCategory,
    reviews,
    cart,
    cartCount,
    cartSubtotal,
    wishlist,
    orders,
    users: customerAccounts,
    currentUser,
    helpfulVotes,
    settings,
    appliedPromo,
    activityLog,
    clearActivityLog,
    supportTickets,
    activeView,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    selectedProductId,
    selectedProduct,
    setSelectedProductId: openProduct,
    openProduct,
    goToCheckout,
    lastOrder,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    toasts,
    dismissToast,
    notify,
    navigateTo,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    clearWishlist,
    updateSettings,
    applyPromoCode,
    clearPromoCode,
    resetDemoData,
    updateProfile,
    topUpWallet,
    adjustUserPoints,
    placeOrder,
    addReview,
    toggleHelpful,
    deleteReview,
    toggleReviewStatus,
    login,
    register,
    logout,
    changePassword,
    resendVerificationEmail,
    requestPasswordReset,
    submitSupportTicket,
    deleteMyAccount,
    addProduct,
    updateProduct,
    adjustStock,
    setProductStock,
    setProductCategory,
    deleteProduct,
    updateOrderStatus,
    getProductRating,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
