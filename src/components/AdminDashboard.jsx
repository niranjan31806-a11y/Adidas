import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Shield,
  LogOut,
  Plus,
  Minus,
  Pencil,
  Trash2,
  X,
  Package,
  Layers,
  DollarSign,
  Eye,
  EyeOff,
  Award,
  Activity,
  AlertTriangle,
  Users,
  ShoppingCart,
  MessageSquare,
  Check,
  BarChart3,
  Settings,
  LayoutDashboard,
  Star,
  FolderPlus,
  ChevronLeft,
  ChevronRight,
  Pin,
  PinOff,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { StarRow } from './ReviewsSection';
import AccountSettingsPanel from './AccountSettingsPanel';
import { RevenueTrendChart, RevenueBarChart, PaymentDonutChart } from './RevenueCharts';
import ImageCropModal from './ImageCropModal';
import { uploadProductImage, PRODUCT_IMAGE_BUCKET } from '../lib/supabaseClient';
import { formatCurrency } from '../utils/format';
import { modalBackdrop, modalPanel } from './MotionPrimitives';

const INVENTORY_PER_PAGE = 6;

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: 'footwear',
  gender: 'Unisex',
  price: '',
  originalPrice: '',
  stock: '20',
  badge: '',
  image: '',
  material: '',
  fit: 'True to size',
  description: '',
};

const ACTIVITY_TYPES = [
  { id: 'all', label: 'All Activity' },
  { id: 'order', label: 'Orders' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'user', label: 'Users & Wallet' },
  { id: 'review', label: 'Reviews' },
  { id: 'system', label: 'System' },
];

export default function AdminDashboard() {
  const {
    currentUser,
    logout,
    products,
    categories,
    addCategory,
    deleteCategory,
    reviews,
    orders,
    users,
    activityLog,
    clearActivityLog,
    addProduct,
    updateProduct,
    adjustStock,
    setProductStock,
    setProductCategory,
    deleteProduct,
    toggleReviewStatus,
    deleteReview,
    updateOrderStatus,
    adjustUserPoints,
  } = useStore();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [navHovered, setNavHovered] = useState(false);
  const [navPinned, setNavPinned] = useState(false);
  const navExpanded = navHovered || navPinned;
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [inventoryPage, setInventoryPage] = useState(1);
  const [activityFilter, setActivityFilter] = useState('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [cropFile, setCropFile] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [customPoints, setCustomPoints] = useState({});

  // New Category form state
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [catError, setCatError] = useState('');

  const storeCategories = useMemo(
    () => categories.filter((c) => c.id !== 'all'),
    [categories]
  );

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalStock = products.reduce((acc, p) => acc + (p.stock || 0), 0);
    const lowStockItems = products.filter((p) => p.stock > 0 && p.stock <= 10);
    const outOfStockItems = products.filter((p) => p.stock === 0);
    const revenue = validOrders.reduce((acc, o) => acc + (o.total || 0), 0);
    const avgOrderValue = validOrders.length > 0 ? Math.round(revenue / validOrders.length) : 0;
    const totalPoints = users.reduce((acc, u) => acc + (u.points || 0), 0);
    const totalWalletFunds = users.reduce((acc, u) => acc + (u.walletBalance || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === 'Processing').length;

    const categoryBreakdown = storeCategories.map((cat) => {
      const items = products.filter((p) => p.category === cat.id);
      const stock = items.reduce((sum, p) => sum + (p.stock || 0), 0);
      const catRevenue = validOrders.reduce((ordSum, ord) => {
        const matchSum = (ord.items || []).reduce((itemSum, it) => {
          const prod = products.find((p) => p.id === it.productId);
          return prod?.category === cat.id ? itemSum + it.price * it.qty : itemSum;
        }, 0);
        return ordSum + matchSum;
      }, 0);
      return {
        id: cat.id,
        label: cat.label,
        count: items.length,
        stock,
        revenue: catRevenue,
        pct: totalStock > 0 ? Math.round((stock / totalStock) * 100) : 0,
        revPct: revenue > 0 ? Math.round((catRevenue / revenue) * 100) : 0,
      };
    });

    const paymentMap = {};
    validOrders.forEach((o) => {
      const key = o.paymentMethod || 'Card';
      paymentMap[key] = (paymentMap[key] || 0) + (o.total || 0);
    });
    const paymentBreakdown = Object.entries(paymentMap).map(([method, amount]) => ({
      method,
      amount,
      pct: revenue > 0 ? Math.round((amount / revenue) * 100) : 0,
    }));

    const approvedReviews = reviews.filter((r) => r.status === 'approved');
    const avgRating =
      approvedReviews.length > 0
        ? (approvedReviews.reduce((a, r) => a + r.rating, 0) / approvedReviews.length).toFixed(1)
        : '0.0';
    const ratingDist = [5, 4, 3, 2, 1].map((star) => {
      const count = approvedReviews.filter((r) => r.rating === star).length;
      return {
        star,
        count,
        pct: approvedReviews.length > 0 ? Math.round((count / approvedReviews.length) * 100) : 0,
      };
    });

    const orderStatusCounts = {
      Processing: orders.filter((o) => o.status === 'Processing').length,
      'In Transit': orders.filter((o) => o.status === 'In Transit').length,
      Delivered: orders.filter((o) => o.status === 'Delivered').length,
      Cancelled: orders.filter((o) => o.status === 'Cancelled').length,
    };

    return {
      productCount: products.length,
      totalStock,
      lowStockItems,
      outOfStockItems,
      revenue,
      avgOrderValue,
      totalPoints,
      totalWalletFunds,
      pendingOrders,
      categoryBreakdown,
      paymentBreakdown,
      avgRating,
      ratingDist,
      orderStatusCounts,
    };
  }, [products, storeCategories, orders, users, reviews]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (stockFilter === 'instock' && p.stock <= 10) return false;
      if (stockFilter === 'low' && !(p.stock > 0 && p.stock <= 10)) return false;
      if (stockFilter === 'out' && p.stock !== 0) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [products, searchTerm, categoryFilter, stockFilter]);

  const invTotalPages = Math.max(1, Math.ceil(filteredProducts.length / INVENTORY_PER_PAGE));
  const safeInvPage = Math.min(inventoryPage, invTotalPages);
  const invStart = (safeInvPage - 1) * INVENTORY_PER_PAGE;
  const pagedInventory = filteredProducts.slice(invStart, invStart + INVENTORY_PER_PAGE);

  const filteredActivity = useMemo(() => {
    if (activityFilter === 'all') return activityLog;
    return activityLog.filter((a) => a.type === activityFilter);
  }, [activityLog, activityFilter]);

  if (!currentUser || currentUser.role !== 'admin') return null;

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: storeCategories[0]?.id || 'footwear' });
    setFormError('');
    setUploadStatus('');
    setProductModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      gender: product.gender,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      stock: String(product.stock),
      badge: product.badge || '',
      image: product.image || '',
      material: product.material || '',
      fit: product.fit || 'True to size',
      description: product.description || '',
    });
    setFormError('');
    setUploadStatus('');
    setProductModalOpen(true);
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    setFormError('');
    setUploadStatus('');
    setCropFile(file);
  };

  const handleCroppedUpload = async (croppedFile) => {
    setCropFile(null);
    setFormError('');
    setUploadStatus('');
    setUploadingImage(true);
    const res = await uploadProductImage(croppedFile);
    setUploadingImage(false);
    if (!res.ok) {
      setFormError(`Image upload failed: ${res.error}`);
      return;
    }
    setForm((prev) => ({ ...prev, image: res.url }));
    setUploadStatus(`Cropped & uploaded to bucket "${PRODUCT_IMAGE_BUCKET}"`);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price || Number(form.price) <= 0) {
      setFormError('Please provide a valid product name and price.');
      return;
    }
    setFormError('');
    setSavingProduct(true);
    const payload = {
      ...form,
      badge: form.badge || null,
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
    };
    const res = editingId
      ? await updateProduct(editingId, payload)
      : await addProduct(payload);
    setSavingProduct(false);
    if (res && res.ok === false) {
      setFormError(res.error || 'Could not save product to Supabase.');
      return;
    }
    setProductModalOpen(false);
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    setCatError('');
    const res = addCategory(newCatName, newCatDesc);
    if (!res.ok) {
      setCatError(res.error);
      return;
    }
    setNewCatName('');
    setNewCatDesc('');
    setShowCategoryForm(false);
  };

  const activityBadgeClass = (type) => {
    switch (type) {
      case 'order':
        return 'bg-black text-white';
      case 'inventory':
        return 'bg-[#F5F5F5] text-black border border-[#D4D4D4]';
      case 'user':
        return 'bg-[#ECFDF5] text-[#166534] border border-[#166534]';
      case 'review':
        return 'bg-[#FFFBEB] text-[#92400E] border border-[#D97706]';
      default:
        return 'bg-white text-[#525252] border border-[#D4D4D4]';
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'inventory', label: 'Inventory', count: products.length, icon: Layers },
    { id: 'orders', label: 'Orders', count: orders.length, icon: ShoppingCart },
    { id: 'customers', label: 'Customers & Points', count: users.length, icon: Users },
    { id: 'reviews', label: 'Reviews', count: reviews.length, icon: MessageSquare },
    { id: 'activity', label: 'Activity Log', count: activityLog.length, icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <section className="animate-page-in mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-black pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 label-micro text-black">
            <Shield className="h-3.5 w-3.5" /> Administrator Operations Portal
          </p>
          <h1 className="mt-1 text-2xl font-extrabold uppercase tracking-[-0.02em] text-black sm:text-3xl">
            Admin Console
          </h1>
          <p className="mt-1 text-xs text-[#525252]">
            Signed in as {currentUser.email}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={openAddModal} className="btn-primary py-2.5 text-[10px]">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </button>
          <button type="button" onClick={logout} className="btn-secondary py-2.5 text-[10px]">
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Left-Side Hover-Expandable Sidebar + Main Content */}
      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* LEFT HOVER-EXPANDABLE NAVIGATION RAIL */}
        <aside
          onMouseEnter={() => setNavHovered(true)}
          onMouseLeave={() => setNavHovered(false)}
          className={`shrink-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-28 ${
            navExpanded ? 'lg:w-64' : 'lg:w-[70px]'
          }`}
        >
          <nav
            aria-label="Admin navigation"
            className="overflow-hidden border border-[#D4D4D4] bg-white"
          >
            {/* Header + pin control */}
            <div className="flex h-12 items-center justify-between border-b border-[#E5E5E5] bg-[#F5F5F5] px-4">
              <span
                className={`overflow-hidden whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.16em] text-[#525252] transition-all duration-200 ${
                  navExpanded ? 'w-auto opacity-100' : 'lg:w-0 lg:opacity-0'
                }`}
              >
                Admin Menu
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
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => setActiveTab(item.id)}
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
                          className={`shrink-0 px-1.5 py-0.5 text-[9px] font-extrabold leading-none ${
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
        </aside>

        {/* RIGHT MAIN CONTENT */}
        <div className="min-w-0 flex-1">
          {/* ================= NEW SINGLE-PAGE DASHBOARD (REVENUE + STATS + ANALYTICS + USER ACTIVITIES) ================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <p className="label-micro">Unified Live Analytics</p>
                <h2 className="mt-1 text-xl font-extrabold uppercase tracking-tight text-black">
                  Dashboard — Revenue, Statistics &amp; User Activities
                </h2>
              </div>

              {/* Revenue & Key Performance Metrics */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total Revenue', value: formatCurrency(metrics.revenue), sub: 'All non-cancelled orders', icon: DollarSign },
                  { label: 'Avg Order Value', value: formatCurrency(metrics.avgOrderValue), sub: `From ${orders.length} orders`, icon: ShoppingCart },
                  { label: 'Customer Wallet Pool', value: formatCurrency(metrics.totalWalletFunds), sub: `${users.length} active wallet(s)`, icon: Award },
                  { label: 'Avg Store Rating', value: `${metrics.avgRating} / 5`, sub: `Across ${reviews.length} reviews`, icon: Star },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="border border-black bg-black p-5 text-white">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#A3A3A3]">
                          {kpi.label}
                        </span>
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <p className="mt-3 text-2xl font-extrabold tracking-tight">{kpi.value}</p>
                      <p className="mt-1 text-[11px] text-[#D4D4D4]">{kpi.sub}</p>
                    </div>
                  );
                })}
              </div>

              {/* Pictorial Revenue Representations */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="xl:col-span-7">
                  <RevenueTrendChart orders={orders} />
                </div>
                <div className="xl:col-span-5">
                  <PaymentDonutChart paymentBreakdown={metrics.paymentBreakdown} totalRevenue={metrics.revenue} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="xl:col-span-7">
                  <RevenueBarChart categoryBreakdown={metrics.categoryBreakdown} />
                </div>

                {/* Rating Distribution */}
                <div className="border border-[#E5E5E5] bg-white p-5 xl:col-span-5">
                  <h3 className="mb-4 border-b border-[#E5E5E5] pb-2.5 text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                    Customer Rating Analytics
                  </h3>
                  <div className="space-y-3 pt-2">
                    {metrics.ratingDist.map((row) => (
                      <div key={row.star} className="flex items-center gap-3 text-xs">
                        <span className="w-10 shrink-0 font-bold text-black">{row.star} Star</span>
                        <div className="h-2.5 flex-1 bg-[#ECECEC]">
                          <div className="h-full bg-black transition-all duration-300" style={{ width: `${row.pct}%` }} />
                        </div>
                        <span className="w-8 shrink-0 text-right font-semibold text-[#525252]">{row.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* All User Activities Performed */}
              <div className="border border-[#E5E5E5] bg-white p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
                  <div>
                    <p className="label-micro">Real-Time User &amp; Store Feed</p>
                    <h3 className="text-sm font-extrabold uppercase tracking-[0.1em] text-black">
                      All Activities Performed ({activityLog.length})
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ACTIVITY_TYPES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActivityFilter(t.id)}
                        className={`border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${
                          activityFilter === t.id
                            ? 'border-black bg-black text-white'
                            : 'border-[#D4D4D4] text-[#525252] hover:border-black'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="max-h-[380px] divide-y divide-[#F0F0F0] overflow-y-auto pr-1">
                  {filteredActivity.length === 0 ? (
                    <p className="py-8 text-center text-xs text-[#525252]">No matching activities yet.</p>
                  ) : (
                    filteredActivity.map((act) => (
                      <div key={act.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className={`shrink-0 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] ${activityBadgeClass(act.type)}`}>
                            {act.type}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-black">{act.message}</p>
                            <p className="text-[11px] text-[#767677]">Performed by {act.actor}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-[#767677]">
                          {act.timestamp}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= OVERVIEW ================= */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total Revenue', value: formatCurrency(metrics.revenue), sub: `${orders.length} total orders`, icon: DollarSign },
                  { label: 'Total Stock Units', value: metrics.totalStock, sub: `Across ${metrics.productCount} products`, icon: Package },
                  {
                    label: 'Low / Out of Stock',
                    value: metrics.lowStockItems.length + metrics.outOfStockItems.length,
                    sub: `${metrics.outOfStockItems.length} out of stock`,
                    icon: AlertTriangle,
                  },
                  { label: 'Pending Orders', value: metrics.pendingOrders, sub: 'Awaiting dispatch', icon: ShoppingCart },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="border border-[#E5E5E5] bg-[#F5F5F5] p-5">
                      <div className="flex items-center justify-between">
                        <span className="label-micro">{kpi.label}</span>
                        <Icon className="h-4 w-4 text-black" />
                      </div>
                      <p className="mt-3 text-2xl font-extrabold tracking-tight text-black">{kpi.value}</p>
                      <p className="mt-1 text-[11px] text-[#767677]">{kpi.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="border border-[#E5E5E5] bg-white p-6 xl:col-span-7">
                  <h2 className="mb-4 border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                    Stock By Category
                  </h2>
                  <div className="space-y-4">
                    {metrics.categoryBreakdown.map((cat) => (
                      <div key={cat.id}>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-bold text-black">
                            {cat.label} <span className="font-normal text-[#767677]">({cat.count})</span>
                          </span>
                          <span className="font-extrabold text-black">{cat.stock} units ({cat.pct}%)</span>
                        </div>
                        <div className="h-2.5 w-full bg-[#ECECEC]">
                          <div className="h-full bg-black" style={{ width: `${cat.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-[#E5E5E5] bg-white p-6 xl:col-span-5">
                  <h2 className="mb-4 border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                    Order Status Overview
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(metrics.orderStatusCounts).map(([status, count]) => (
                      <div key={status} className="border border-[#E5E5E5] bg-[#F5F5F5] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#525252]">{status}</p>
                        <p className="mt-1.5 text-2xl font-extrabold text-black">{count}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border border-[#E5E5E5] bg-white p-6">
                <h2 className="mb-4 flex items-center gap-2 border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                  <AlertTriangle className="h-4 w-4" /> Low &amp; Out-of-Stock Alerts
                </h2>
                {metrics.lowStockItems.length + metrics.outOfStockItems.length === 0 ? (
                  <p className="py-6 text-center text-xs font-semibold text-[#166534]">
                    All products are well stocked (above 10 units).
                  </p>
                ) : (
                  <div className="divide-y divide-[#F0F0F0]">
                    {[...metrics.outOfStockItems, ...metrics.lowStockItems].map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                        <div>
                          <p className="font-bold text-black">{p.name}</p>
                          <p className="text-[11px] text-[#767677]">
                            {p.categoryLabel} &middot;{' '}
                            <span className={p.stock === 0 ? 'font-bold text-[#991B1B]' : 'font-bold text-[#92400E]'}>
                              {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => adjustStock(p.id, 10)}
                          className="border border-black bg-black px-2.5 py-1.5 text-[10px] font-bold uppercase text-white hover:bg-[#262626]"
                        >
                          +10 Stock
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= INVENTORY MANAGEMENT + ADD CATEGORY + PAGINATION ================= */}
          {activeTab === 'inventory' && (
            <div className="space-y-5">
              {/* Toolbar */}
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setInventoryPage(1);
                    }}
                    placeholder="Search name, SKU, or category..."
                    className="input-field w-full sm:w-64 py-2 text-xs"
                  />
                  <select
                    aria-label="Filter by category"
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setInventoryPage(1);
                    }}
                    className="border border-[#D4D4D4] bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-[0.06em] text-black focus:border-black focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        Category: {c.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter by stock level"
                    value={stockFilter}
                    onChange={(e) => {
                      setStockFilter(e.target.value);
                      setInventoryPage(1);
                    }}
                    className="border border-[#D4D4D4] bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-[0.06em] text-black focus:border-black focus:outline-none"
                  >
                    <option value="all">Stock: All</option>
                    <option value="instock">Healthy (&gt; 10)</option>
                    <option value="low">Low (1–10)</option>
                    <option value="out">Out (0)</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCategoryForm((v) => !v);
                      setCatError('');
                    }}
                    className="btn-secondary py-2 px-3.5 text-[10px]"
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    <span>{showCategoryForm ? 'Close Category Panel' : 'Add Category'}</span>
                  </button>
                  <button type="button" onClick={openAddModal} className="btn-primary py-2 px-3.5 text-[10px]">
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Product</span>
                  </button>
                </div>
              </div>

              {/* Add / Manage Category Panel */}
              {showCategoryForm && (
                <div className="border border-black bg-[#F5F5F5] p-5">
                  <p className="label-micro mb-3">Create New Product Category</p>
                  <form onSubmit={handleAddCategory} className="grid grid-cols-1 gap-3 md:grid-cols-12">
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="Category name (e.g. Hoodies, Caps, Socks)"
                      className="input-field md:col-span-4 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="Short description (optional)"
                      className="input-field md:col-span-5 py-2 text-xs"
                    />
                    <button type="submit" className="btn-primary md:col-span-3 py-2 text-[10px]">
                      <Plus className="h-3.5 w-3.5" /> Create Category
                    </button>
                  </form>
                  {catError && (
                    <p className="mt-2 text-xs font-semibold text-[#991B1B]">{catError}</p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#D4D4D4] pt-3">
                    {storeCategories.map((c) => {
                      const isCustom = !['footwear', 'men-tshirts', 'women-tshirts', 'jackets'].includes(c.id);
                      return (
                        <span
                          key={c.id}
                          className="inline-flex items-center gap-2 border border-[#D4D4D4] bg-white px-2.5 py-1 text-[11px] font-bold text-black"
                        >
                          <span>{c.label}</span>
                          {isCustom && (
                            <button
                              type="button"
                              onClick={() => {
                                const r = deleteCategory(c.id);
                                if (!r.ok) setCatError(r.error);
                              }}
                              aria-label={`Remove ${c.label}`}
                              className="text-[#767677] hover:text-[#991B1B]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Inventory Table */}
              <div className="overflow-x-auto border border-[#E5E5E5] bg-white">
                <table className="w-full min-w-[860px] text-left text-xs">
                  <thead className="border-b border-black bg-[#F5F5F5] text-[10px] font-bold uppercase tracking-[0.12em] text-black">
                    <tr>
                      <th className="px-4 py-3.5">Product</th>
                      <th className="px-4 py-3.5">SKU</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Price</th>
                      <th className="px-4 py-3.5">Stock Controls</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {pagedInventory.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-xs text-[#525252]">
                          No inventory items match your filters.
                        </td>
                      </tr>
                    ) : (
                      pagedInventory.map((p) => (
                        <tr key={p.id} className="hover:bg-[#FAFAFA]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="h-10 w-10 border border-[#E5E5E5] bg-[#F2F2F2] object-cover"
                              />
                              <div>
                                <p className="font-bold text-black">{p.name}</p>
                                <p className="text-[11px] text-[#767677]">{p.gender}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-[#525252]">{p.sku}</td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`Category for ${p.name}`}
                              value={p.category}
                              onChange={(e) => setProductCategory(p.id, e.target.value)}
                              className="border border-[#D4D4D4] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-black focus:border-black focus:outline-none"
                            >
                              {storeCategories.map((c) => (
                                <option key={c.id} value={c.id}>{c.label}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 font-bold text-black">{formatCurrency(p.price)}</td>
                          <td className="px-4 py-3">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => adjustStock(p.id, -5)}
                                className="border border-[#D4D4D4] px-1.5 py-1 text-[10px] font-bold hover:border-black"
                              >
                                −5
                              </button>
                              <button
                                type="button"
                                onClick={() => adjustStock(p.id, -1)}
                                className="border border-[#D4D4D4] p-1 hover:border-black"
                                aria-label="Decrease stock by 1"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <input
                                type="number"
                                min="0"
                                aria-label={`Stock count for ${p.name}`}
                                value={p.stock}
                                onChange={(e) => setProductStock(p.id, e.target.value)}
                                className="w-12 border border-black px-1 py-1 text-center text-xs font-extrabold text-black focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => adjustStock(p.id, 1)}
                                className="border border-[#D4D4D4] p-1 hover:border-black"
                                aria-label="Increase stock by 1"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => adjustStock(p.id, 10)}
                                className="border border-black bg-black px-1.5 py-1 text-[10px] font-bold text-white hover:bg-[#262626]"
                              >
                                +10
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                                p.stock > 10
                                  ? 'bg-[#ECFDF5] text-[#166534]'
                                  : p.stock > 0
                                  ? 'bg-[#FFFBEB] text-[#92400E]'
                                  : 'bg-[#FEF2F2] text-[#991B1B]'
                              }`}
                            >
                              {p.stock > 10 ? 'In Stock' : p.stock > 0 ? 'Low' : 'Out'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                aria-label={`Edit ${p.name}`}
                                className="border border-[#D4D4D4] p-1.5 text-black hover:border-black hover:bg-black hover:text-white"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              {confirmDeleteId === p.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteProduct(p.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="inline-flex items-center gap-1 border border-[#991B1B] bg-[#991B1B] px-2 py-1 text-[10px] font-bold uppercase text-white"
                                >
                                  <Check className="h-3 w-3" /> Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(p.id)}
                                  aria-label={`Delete ${p.name}`}
                                  className="border border-[#D4D4D4] p-1.5 text-[#525252] hover:border-[#991B1B] hover:bg-[#991B1B] hover:text-white"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Inventory Bottom Pagination */}
              {filteredProducts.length > 0 && (
                <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E5E5] pt-4 sm:flex-row">
                  <p className="text-xs text-[#525252]">
                    Showing {invStart + 1}–{Math.min(invStart + INVENTORY_PER_PAGE, filteredProducts.length)} of {filteredProducts.length} products
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safeInvPage === 1}
                      onClick={() => setInventoryPage(safeInvPage - 1)}
                      className="inline-flex items-center gap-1 border border-[#D4D4D4] bg-white px-2.5 py-1.5 text-[10px] font-bold uppercase text-black hover:border-black disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Prev
                    </button>
                    {Array.from({ length: invTotalPages }, (_, i) => i + 1).map((pg) => (
                      <button
                        key={pg}
                        type="button"
                        onClick={() => setInventoryPage(pg)}
                        className={`h-8 min-w-[32px] border px-2 text-xs font-bold ${
                          pg === safeInvPage
                            ? 'border-black bg-black text-white'
                            : 'border-[#D4D4D4] bg-white text-black hover:border-black'
                        }`}
                      >
                        {pg}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={safeInvPage === invTotalPages}
                      onClick={() => setInventoryPage(safeInvPage + 1)}
                      className="inline-flex items-center gap-1 border border-[#D4D4D4] bg-white px-2.5 py-1.5 text-[10px] font-bold uppercase text-black hover:border-black disabled:opacity-40"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= ORDERS ================= */}
          {activeTab === 'orders' && (
            <div className="overflow-x-auto border border-[#E5E5E5] bg-white">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead className="border-b border-black bg-[#F5F5F5] text-[10px] font-bold uppercase tracking-[0.12em] text-black">
                  <tr>
                    <th className="px-4 py-3.5">Order ID</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Points</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-4 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3.5 font-mono font-bold text-black">{ord.id}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-black">{ord.customerName}</p>
                        <p className="text-[11px] text-[#767677]">{ord.customerEmail}</p>
                      </td>
                      <td className="px-4 py-3.5 text-[#525252]">{ord.paymentMethod || 'Card'}</td>
                      <td className="px-4 py-3.5">
                        {ord.pointsEarned > 0 && <span className="font-bold text-[#166534]">+{ord.pointsEarned}</span>}
                        {ord.pointsUsed > 0 && <span className="ml-2 font-bold text-[#991B1B]">−{ord.pointsUsed}</span>}
                        {!ord.pointsEarned && !ord.pointsUsed && '—'}
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-black">{formatCurrency(ord.total)}</td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Order status for ${ord.id}`}
                          value={ord.status}
                          onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                          className="border border-[#D4D4D4] bg-white px-2.5 py-1.5 text-[11px] font-bold uppercase text-black focus:border-black focus:outline-none"
                        >
                          <option value="Processing">Processing</option>
                          <option value="In Transit">In Transit</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ================= CUSTOMERS & POINTS ================= */}
          {activeTab === 'customers' && (
            <div className="overflow-x-auto border border-[#E5E5E5] bg-white">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead className="border-b border-black bg-[#F5F5F5] text-[10px] font-bold uppercase tracking-[0.12em] text-black">
                  <tr>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Phone / City</th>
                    <th className="px-4 py-3.5">Wallet</th>
                    <th className="px-4 py-3.5">Points</th>
                    <th className="px-4 py-3.5 text-right">Point Management</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-black">{u.name}</p>
                        <p className="text-[11px] text-[#767677]">{u.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-[#525252]">
                        <p>{u.phone || '—'}</p>
                        <p className="text-[11px] text-[#767677]">{u.city || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-black">{formatCurrency(u.walletBalance || 0)}</td>
                      <td className="px-4 py-3.5 font-extrabold text-black">{u.points || 0} pts</td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustUserPoints(u.id, 50, 'Admin bonus (+50 pts)')}
                            className="border border-black bg-black px-2 py-1 text-[10px] font-bold uppercase text-white hover:bg-[#262626]"
                          >
                            +50
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustUserPoints(u.id, -50, 'Admin adjustment (−50 pts)')}
                            className="border border-[#D4D4D4] px-2 py-1 text-[10px] font-bold uppercase text-black hover:border-black"
                          >
                            −50
                          </button>
                          <input
                            type="number"
                            min="1"
                            placeholder="Pts"
                            value={customPoints[u.id] || ''}
                            onChange={(e) => setCustomPoints({ ...customPoints, [u.id]: e.target.value })}
                            className="w-14 border border-[#D4D4D4] px-1.5 py-1 text-[11px] font-semibold focus:border-black focus:outline-none"
                          />
                          <button
                            type="button"
                            aria-label="Add custom points"
                            onClick={() => {
                              const val = Number(customPoints[u.id]);
                              if (val > 0) {
                                adjustUserPoints(u.id, val, `Admin credit (+${val} pts)`);
                                setCustomPoints({ ...customPoints, [u.id]: '' });
                              }
                            }}
                            className="border border-[#D4D4D4] p-1 text-black hover:border-black"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Deduct custom points"
                            onClick={() => {
                              const val = Number(customPoints[u.id]);
                              if (val > 0) {
                                adjustUserPoints(u.id, -val, `Admin deduction (−${val} pts)`);
                                setCustomPoints({ ...customPoints, [u.id]: '' });
                              }
                            }}
                            className="border border-[#D4D4D4] p-1 text-[#525252] hover:border-[#991B1B] hover:text-[#991B1B]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ================= REVIEWS ================= */}
          {activeTab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((rev) => {
                const prod = products.find((p) => p.id === rev.productId);
                return (
                  <div
                    key={rev.id}
                    className={`flex flex-col justify-between gap-4 border bg-white p-5 sm:flex-row sm:items-start ${
                      rev.status === 'hidden' ? 'border-[#D4D4D4] opacity-65' : 'border-[#E5E5E5]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <StarRow rating={rev.rating} />
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                            rev.status === 'approved'
                              ? 'bg-[#ECFDF5] text-[#166534]'
                              : 'border border-[#D4D4D4] bg-[#F5F5F5] text-[#525252]'
                          }`}
                        >
                          {rev.status}
                        </span>
                        <span className="text-[11px] text-[#767677]">
                          {prod?.name || 'Product'} &middot; {rev.date}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-black">{rev.title}</h3>
                      <p className="max-w-2xl text-xs leading-relaxed text-[#333333]">{rev.comment}</p>
                      <p className="text-[11px] font-semibold text-[#525252]">By {rev.author}</p>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => toggleReviewStatus(rev.id)}
                        className="inline-flex items-center gap-1.5 border border-[#D4D4D4] px-3 py-1.5 text-[10px] font-bold uppercase text-black hover:border-black"
                      >
                        {rev.status === 'approved' ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Approve
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReview(rev.id)}
                        aria-label="Delete review"
                        className="border border-[#D4D4D4] px-2.5 py-1.5 text-[#525252] hover:border-[#991B1B] hover:bg-[#991B1B] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ================= ACTIVITY LOG ================= */}
          {activeTab === 'activity' && (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {ACTIVITY_TYPES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActivityFilter(t.id)}
                      className={`border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
                        activityFilter === t.id
                          ? 'border-black bg-black text-white'
                          : 'border-[#D4D4D4] bg-white text-[#525252] hover:border-black'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                {activityLog.length > 0 && (
                  <button
                    type="button"
                    onClick={clearActivityLog}
                    className="btn-secondary py-1.5 px-3 text-[10px]"
                  >
                    Clear Log
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#F0F0F0] border border-[#E5E5E5] bg-white">
                {filteredActivity.length === 0 ? (
                  <p className="py-12 text-center text-xs text-[#525252]">No activity events recorded.</p>
                ) : (
                  filteredActivity.map((act) => (
                    <div key={act.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`shrink-0 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] ${activityBadgeClass(act.type)}`}>
                          {act.type}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-black">{act.message}</p>
                          <p className="text-[11px] text-[#767677]">Actor: {act.actor}</p>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-[#767677]">{act.timestamp}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ================= SETTINGS ================= */}
          {activeTab === 'settings' && <AccountSettingsPanel role="admin" />}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <AnimatePresence>
        {productModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              variants={modalBackdrop}
              initial="initial"
              animate="animate"
              exit="exit"
              onClick={() => setProductModalOpen(false)}
              className="fixed inset-0 bg-black/55"
            />
            <motion.div
              variants={modalPanel}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto border border-black bg-white p-6 sm:p-7"
            >
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-black">
                  {editingId ? 'Edit Product & Inventory' : 'Add New Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  aria-label="Close modal"
                  className="p-1 hover:bg-[#F5F5F5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="label-micro mb-1 block">Product Name *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Ultraboost Stride 26"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-micro mb-1 block">SKU</label>
                    <input
                      type="text"
                      value={form.sku}
                      onChange={(e) => setForm({ ...form, sku: e.target.value })}
                      placeholder="ADI-0001"
                      className="input-field font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-micro mb-1 block">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="input-field"
                    >
                      {storeCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label-micro mb-1 block">Gender</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="input-field"
                    >
                      <option value="Unisex">Unisex</option>
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="label-micro mb-1 block">Price (₹) *</label>
                    <input
                      type="number"
                      min="1"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="2499"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-micro mb-1 block">MRP (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.originalPrice}
                      onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                      placeholder="Optional"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-micro mb-1 block">Stock</label>
                    <input
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-micro mb-1 block">Badge</label>
                    <select
                      value={form.badge}
                      onChange={(e) => setForm({ ...form, badge: e.target.value })}
                      className="input-field"
                    >
                      <option value="">None</option>
                      <option value="New">New</option>
                      <option value="Best Seller">Best Seller</option>
                      <option value="Limited">Limited</option>
                      <option value="Sale">Sale</option>
                    </select>
                  </div>
                </div>
                {/* Product Image Upload (Supabase Storage bucket: adidas_images) */}
                <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-4">
                  <label className="label-micro mb-2 block">
                    Product Image (Bucket: {PRODUCT_IMAGE_BUCKET})
                  </label>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden border border-[#D4D4D4] bg-white">
                      {form.image ? (
                        <img
                          src={form.image}
                          alt="Product preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-7 w-7 text-[#A3A3A3]" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="btn-secondary inline-flex cursor-pointer py-2 px-4 text-[10px]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingImage ? 'Uploading...' : 'Upload Image File'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingImage}
                          onChange={handleImageSelect}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={form.image}
                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                        placeholder="Or paste image URL..."
                        className="input-field py-1.5 text-xs"
                      />
                      {uploadStatus && (
                        <p className="text-[11px] font-semibold text-[#166534]">{uploadStatus}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label-micro mb-1 block">Material</label>
                  <input
                    type="text"
                    value={form.material}
                    onChange={(e) => setForm({ ...form, material: e.target.value })}
                    placeholder="e.g. 100% combed organic cotton (240 gsm)"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-micro mb-1 block">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Concise description highlighting fabric, fit, and purpose."
                    className="input-field resize-none"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-[#991B1B]">{formError}</p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setProductModalOpen(false)} className="btn-secondary py-2.5">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploadingImage || savingProduct}
                    className="btn-primary py-2.5"
                  >
                    {savingProduct
                      ? 'Saving...'
                      : editingId
                      ? 'Save Changes'
                      : 'Create Product'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Image Crop Modal (appears before uploading to adidas_images) */}
      {cropFile && (
        <ImageCropModal
          file={cropFile}
          onCancel={() => setCropFile(null)}
          onConfirm={handleCroppedUpload}
        />
      )}
    </section>
  );
}
