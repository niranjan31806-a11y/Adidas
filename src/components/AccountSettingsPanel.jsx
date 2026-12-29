import { useState } from 'react';
import {
  User,
  ShieldCheck,
  HelpCircle,
  Lock,
  Eye,
  EyeOff,
  Download,
  Trash2,
  Check,
  ChevronDown,
  ChevronUp,
  Send,
  LogOut,
  Mail,
  Clock,
  Smartphone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

function SwitchRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#F0F0F0] py-3.5 last:border-b-0">
      <div>
        <p className="text-sm font-bold text-black">{label}</p>
        <p className="mt-0.5 text-xs text-[#525252]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 border transition-colors ${
          checked ? 'border-black bg-black' : 'border-[#A3A3A3] bg-[#E5E5E5]'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

const USER_FAQS = [
  {
    q: 'How do I earn and redeem loyalty points?',
    a: 'Every purchase strictly above ₹1,000 automatically awards +50 loyalty points to your account. At checkout, check "Apply Points" to discount 1 point = ₹1 off your next order.',
  },
  {
    q: 'How does the ATHLEX Wallet work?',
    a: 'You can add money to your ATHLEX Wallet from your Dashboard using UPI, Bank Transfer, or Card. Select "ATHLEX Wallet" at checkout for one-click payment with zero extra fees.',
  },
  {
    q: 'Which promo codes are currently active?',
    a: 'Use ADIDAS15 for 15% off storewide or WELCOME500 for flat ₹500 off orders above ₹2,500. Both can be applied on the Offers page or directly at Checkout.',
  },
  {
    q: 'What is the shipping & return policy?',
    a: 'Standard shipping is free on orders over ₹1,500 (otherwise ₹149). Express Priority Air is ₹299. Unworn items with tags may be returned or exchanged within 30 days.',
  },
  {
    q: 'How can I protect my account?',
    a: 'Visit the Privacy & Security tab to change your password, enable Two-Factor Authentication (2FA), turn on login alerts, and manage data sharing preferences.',
  },
];

const ADMIN_FAQS = [
  {
    q: 'How do I restock or re-categorize inventory items?',
    a: 'Open the Inventory tab in the Admin Dashboard. Use the inline −5, −1, editable stock box, +1, and +10 controls to update stock, or pick a new category directly from the Category dropdown.',
  },
  {
    q: 'How do I monitor live activity on the storefront?',
    a: 'The Overview tab shows live KPIs, category stock distribution, order pipeline counts, low-stock alerts, and the Recent Website Activity feed. Use the Activity Log tab for the full filterable audit trail.',
  },
  {
    q: 'How do I manage customer loyalty points?',
    a: 'Open the Customers & Points tab to view every registered customer’s wallet and points balance, then apply +50, −50, or custom point credits/deductions.',
  },
  {
    q: 'How do I moderate customer reviews?',
    a: 'Go to the Reviews tab to approve, hide, or remove published customer reviews. Hidden reviews immediately disappear from public product pages.',
  },
  {
    q: 'Can the primary administrator account be deleted?',
    a: 'No. For operational safety, the built-in administrator account cannot be deleted. You can update its password and enable 2FA under Privacy & Security.',
  },
];

export default function AccountSettingsPanel({ role = 'user' }) {
  const {
    currentUser,
    settings,
    updateSettings,
    updateProfile,
    changePassword,
    submitSupportTicket,
    supportTickets,
    deleteMyAccount,
    orders,
    activityLog,
    logout,
    notify,
  } = useStore();

  const isAdmin = role === 'admin';
  const [section, setSection] = useState('account'); // 'account' | 'security' | 'help'

  // Account settings state
  const [displayName, setDisplayName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [savedFlag, setSavedFlag] = useState(false);

  // Password change state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  // Delete confirm
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Help panel state
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState(isAdmin ? 'Inventory & Operations' : 'Orders & Delivery');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketError, setTicketError] = useState('');
  const [lastTicketId, setLastTicketId] = useState('');

  const faqs = (isAdmin ? ADMIN_FAQS : USER_FAQS).filter(
    (item) =>
      !faqQuery.trim() ||
      item.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(faqQuery.toLowerCase())
  );

  const visibleTickets = isAdmin
    ? supportTickets
    : supportTickets.filter((t) => t.email === currentUser?.email);

  const handleSaveAccount = (e) => {
    e.preventDefault();
    updateProfile({ name: displayName, phone });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1600);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess(false);
    if (newPw !== confirmPw) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    const res = await changePassword(currentPw, newPw);
    if (!res.ok) {
      setPwError(res.error);
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPwSuccess(true);
    setTimeout(() => setPwSuccess(false), 2600);
  };

  const handleExportData = () => {
    try {
      const payload = isAdmin
        ? { exportedAt: new Date().toISOString(), role: 'admin', user: currentUser, totalOrders: orders.length, recentActivity: activityLog.slice(0, 30) }
        : { exportedAt: new Date().toISOString(), role: 'user', profile: currentUser, orders: orders.filter((o) => o.customerEmail === currentUser?.email) };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = isAdmin ? 'adidas-admin-export.json' : 'adidas-account-data.json';
      a.click();
      URL.revokeObjectURL(url);
      notify('Data export downloaded (JSON)', 'success');
    } catch {
      notify('Unable to download export in this browser context', 'neutral');
    }
  };

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    setTicketError('');
    const res = submitSupportTicket({
      subject: ticketSubject,
      category: ticketCategory,
      message: ticketMessage,
    });
    if (!res.ok) {
      setTicketError(res.error);
      return;
    }
    setLastTicketId(res.ticket.id);
    setTicketSubject('');
    setTicketMessage('');
  };

  const menuItems = [
    { id: 'account', label: 'Account Settings', icon: User },
    { id: 'security', label: 'Privacy & Security', icon: ShieldCheck },
    { id: 'help', label: 'Help Panel', icon: HelpCircle },
  ];

  return (
    <div className="border border-[#E5E5E5] bg-white">
      {/* Header */}
      <div className="border-b border-[#E5E5E5] bg-[#F5F5F5] px-6 py-5">
        <p className="label-micro">{isAdmin ? 'Administrator Settings Menu' : 'Customer Settings Menu'}</p>
        <h2 className="mt-1 text-xl font-extrabold uppercase tracking-tight text-black">
          Account, Privacy &amp; Help
        </h2>
      </div>

      {/* Horizontal sub-menu */}
      <div className="flex flex-wrap border-b border-[#E5E5E5] px-2 sm:px-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
                active ? 'border-black text-black' : 'border-transparent text-[#767677] hover:text-black'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-6 sm:p-8">
        {/* ================= ACCOUNT SETTINGS ================= */}
        {section === 'account' && (
          <div className="space-y-8">
            <form onSubmit={handleSaveAccount} className="space-y-4">
              <p className="label-micro">Basic Account Information</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="st-name" className="label-micro mb-1 block">Display Name</label>
                  <input
                    id="st-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="st-email" className="label-micro mb-1 block">Account Email</label>
                  <input
                    id="st-email"
                    type="email"
                    value={currentUser?.email || ''}
                    disabled
                    className="input-field bg-[#F5F5F5] text-[#767677] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label htmlFor="st-phone" className="label-micro mb-1 block">Phone Number</label>
                  <input
                    id="st-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98450 22190"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-micro mb-1 block">Role &amp; Access Level</label>
                  <div className="border border-[#D4D4D4] bg-[#F5F5F5] px-3.5 py-2.5 text-sm font-bold text-black">
                    {isAdmin ? 'Administrator — Global Operations' : `Customer — ${currentUser?.tier || 'ATHLEX Club Member'}`}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-[11px] text-[#767677]">
                  Member since {currentUser?.memberSince || '2026'} &middot; ID: {currentUser?.id}
                </span>
                <button type="submit" className="btn-primary py-2.5 px-6 text-[10px]">
                  {savedFlag ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Saved
                    </>
                  ) : (
                    'Save Account Settings'
                  )}
                </button>
              </div>
            </form>

            {/* Role-specific preferences */}
            <div className="border-t border-[#E5E5E5] pt-6">
              <p className="label-micro mb-3">
                {isAdmin ? 'Operations Preferences' : 'Notification & Shopping Preferences'}
              </p>

              {isAdmin ? (
                <div className="space-y-3">
                  <div className="flex flex-col justify-between gap-3 border-b border-[#F0F0F0] pb-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-bold text-black">Low-Stock Alert Threshold</p>
                      <p className="text-xs text-[#525252]">Flag inventory items below this unit count on the Overview dashboard.</p>
                    </div>
                    <select
                      value={settings.lowStockThreshold || 10}
                      onChange={(e) => updateSettings({ lowStockThreshold: Number(e.target.value) })}
                      className="input-field max-w-[160px] py-2 text-xs font-bold"
                    >
                      <option value={5}>5 units</option>
                      <option value={10}>10 units</option>
                      <option value={15}>15 units</option>
                      <option value={20}>20 units</option>
                    </select>
                  </div>
                  <SwitchRow
                    label="Auto-Approve Customer Reviews"
                    description="Publish new verified reviews immediately without manual hold."
                    checked={Boolean(settings.autoApproveReviews)}
                    onChange={(v) => updateSettings({ autoApproveReviews: v })}
                  />
                </div>
              ) : (
                <div>
                  <SwitchRow
                    label="Order Status Notifications"
                    description="Receive alerts for order confirmation, dispatch, and delivery."
                    checked={Boolean(settings.orderUpdates)}
                    onChange={(v) => updateSettings({ orderUpdates: v })}
                  />
                  <SwitchRow
                    label="Offers & Sale Alerts"
                    description="Get notified about promo codes and discounted items."
                    checked={Boolean(settings.offerAlerts)}
                    onChange={(v) => updateSettings({ offerAlerts: v })}
                  />
                  <SwitchRow
                    label="Loyalty Points Alerts"
                    description="Alerts whenever +50 loyalty points are credited or redeemed."
                    checked={Boolean(settings.pointsAlerts)}
                    onChange={(v) => updateSettings({ pointsAlerts: v })}
                  />
                </div>
              )}
            </div>

            {/* Appearance selector inside account settings */}
            <div className="border-t border-[#E5E5E5] pt-6">
              <p className="label-micro mb-3">Appearance</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'white', label: 'Classic White' },
                  { id: 'slate', label: 'Neutral Slate' },
                  { id: 'stone', label: 'Warm Stone' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateSettings({ surfaceTheme: t.id })}
                    className={`border px-4 py-2 text-[11px] font-bold uppercase tracking-[0.08em] ${
                      (settings.surfaceTheme || 'white') === t.id
                        ? 'border-black bg-black text-white'
                        : 'border-[#D4D4D4] bg-white text-black hover:border-black'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="mt-3">
                <SwitchRow
                  label="Reduced Motion"
                  description="Minimize transitions and hover animations."
                  checked={Boolean(settings.reducedMotion)}
                  onChange={(v) => updateSettings({ reducedMotion: v })}
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-[#E5E5E5] pt-5">
              <button type="button" onClick={logout} className="btn-secondary py-2.5 text-[10px]">
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out of Session</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= PRIVACY & SECURITY ================= */}
        {section === 'security' && (
          <div className="space-y-8">
            {/* Password update */}
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                <Lock className="h-4 w-4" /> Change Password
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="pw-curr" className="label-micro mb-1 block">Current Password</label>
                  <div className="relative">
                    <input
                      id="pw-curr"
                      type={showPw ? 'text' : 'password'}
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      placeholder="Current password"
                      className="input-field pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-0 top-0 flex h-full w-10 items-center justify-center text-[#525252]"
                      aria-label="Toggle password visibility"
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="pw-new" className="label-micro mb-1 block">New Password</label>
                  <input
                    id="pw-new"
                    type={showPw ? 'text' : 'password'}
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="pw-conf" className="label-micro mb-1 block">Confirm New Password</label>
                  <input
                    id="pw-conf"
                    type={showPw ? 'text' : 'password'}
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    placeholder="Re-enter new password"
                    className="input-field"
                  />
                </div>
              </div>

              {pwError && (
                <p className="border border-[#991B1B] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                  {pwError}
                </p>
              )}
              {pwSuccess && (
                <p className="border border-[#166534] bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#166534]">
                  Password updated successfully. Use your new password on your next sign-in.
                </p>
              )}

              <button type="submit" className="btn-primary py-2.5 px-6 text-[10px]">
                Update Password
              </button>
            </form>

            {/* Security toggles */}
            <div className="border-t border-[#E5E5E5] pt-6">
              <p className="label-micro mb-2">Authentication &amp; Session Security</p>
              <SwitchRow
                label="Two-Factor Authentication (2FA)"
                description="Require a verification code on new device sign-ins."
                checked={Boolean(settings.twoFactorAuth)}
                onChange={(v) => updateSettings({ twoFactorAuth: v })}
              />
              <SwitchRow
                label="Login Alerts"
                description="Log and notify whenever this account signs in."
                checked={Boolean(settings.loginAlerts)}
                onChange={(v) => updateSettings({ loginAlerts: v })}
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#E5E5E5] bg-[#F5F5F5] p-4 text-xs">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-4 w-4 text-black" />
                  <div>
                    <p className="font-bold text-black">Active Session: Current Browser</p>
                    <p className="text-[11px] text-[#525252]">Signed in as {currentUser?.email}</p>
                  </div>
                </div>
                <span className="border border-[#166534] bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#166534]">
                  Verified
                </span>
              </div>
            </div>

            {/* Privacy Controls */}
            <div className="border-t border-[#E5E5E5] pt-6">
              <p className="label-micro mb-2">Privacy Controls</p>
              <SwitchRow
                label="Public Reviewer Name"
                description="Show your display name alongside published product reviews."
                checked={Boolean(settings.publicProfile)}
                onChange={(v) => updateSettings({ publicProfile: v })}
              />
              <SwitchRow
                label="Personalized Recommendations"
                description="Tailor product suggestions based on wishlist and browsing."
                checked={Boolean(settings.personalizedAds)}
                onChange={(v) => updateSettings({ personalizedAds: v })}
              />
              <SwitchRow
                label="Analytics & Store Diagnostics"
                description="Share anonymous usage metrics to help improve performance."
                checked={Boolean(settings.analyticsSharing)}
                onChange={(v) => updateSettings({ analyticsSharing: v })}
              />
              <SwitchRow
                label="Marketing Communications"
                description="Receive seasonal lookbooks and early access announcements."
                checked={Boolean(settings.marketingEmails)}
                onChange={(v) => updateSettings({ marketingEmails: v })}
              />
            </div>

            {/* Data Export & Delete Account */}
            <div className="grid grid-cols-1 gap-4 border-t border-[#E5E5E5] pt-6 sm:grid-cols-2">
              <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-black">
                  Export Your Data
                </p>
                <p className="mt-1 text-xs text-[#525252]">
                  Download a structured JSON copy of your {isAdmin ? 'operations summary and recent activity' : 'profile and order history'}.
                </p>
                <button
                  type="button"
                  onClick={handleExportData}
                  className="btn-secondary mt-4 py-2 px-4 text-[10px]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download JSON</span>
                </button>
              </div>

              <div className="border border-[#E5E5E5] bg-[#FEF2F2] p-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#991B1B]">
                  {isAdmin ? 'Protected Admin Account' : 'Delete Account'}
                </p>
                <p className="mt-1 text-xs text-[#7F1D1D]">
                  {isAdmin
                    ? 'The primary administrator account is locked against deletion for store safety.'
                    : 'Permanently remove your customer profile and sign out of this session.'}
                </p>
                {!isAdmin && (
                  confirmDelete ? (
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={deleteMyAccount}
                        className="border border-[#991B1B] bg-[#991B1B] px-3 py-2 text-[10px] font-bold uppercase text-white"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="border border-[#D4D4D4] bg-white px-3 py-2 text-[10px] font-bold uppercase text-black"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="mt-4 inline-flex items-center gap-1.5 border border-[#991B1B] bg-white px-3 py-2 text-[10px] font-bold uppercase text-[#991B1B] hover:bg-[#991B1B] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete My Account</span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= HELP PANEL ================= */}
        {section === 'help' && (
          <div className="space-y-8">
            {/* Search FAQs */}
            <div>
              <p className="label-micro mb-2">
                {isAdmin ? 'Administrator Documentation & FAQs' : 'Frequently Asked Questions'}
              </p>
              <input
                type="text"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search help articles (e.g. points, wallet, stock, returns)..."
                className="input-field mb-4 py-2.5 text-xs"
              />
              <div className="border border-[#E5E5E5] divide-y divide-[#E5E5E5]">
                {faqs.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#525252]">No help articles matched your search.</p>
                ) : (
                  faqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={faq.q}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-xs font-bold text-black hover:bg-[#F5F5F5]"
                        >
                          <span>{faq.q}</span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <p className="bg-[#FAFAFA] px-5 pb-4 pt-1 text-xs leading-relaxed text-[#333333]">
                            {faq.a}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Support Contact Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 border border-[#E5E5E5] bg-[#F5F5F5] p-4 text-xs">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-black" />
                <div>
                  <p className="font-bold uppercase tracking-[0.08em] text-black">
                    {isAdmin ? 'Operations Desk' : 'Customer Support'}
                  </p>
                  <p className="mt-0.5 text-[#525252]">
                    {isAdmin ? 'ops-help@adidas-store.com' : 'support@adidas-store.com'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 border border-[#E5E5E5] bg-[#F5F5F5] p-4 text-xs">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-black" />
                <div>
                  <p className="font-bold uppercase tracking-[0.08em] text-black">Support Hours</p>
                  <p className="mt-0.5 text-[#525252]">Monday – Saturday, 09:00 – 20:00 IST</p>
                </div>
              </div>
            </div>

            {/* Submit Support Request */}
            <form onSubmit={handleTicketSubmit} className="border border-black bg-[#FAFAFA] p-6 space-y-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                {isAdmin ? 'Log Internal Support Ticket' : 'Contact Support'}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="hp-subj" className="label-micro mb-1 block">Subject *</label>
                  <input
                    id="hp-subj"
                    type="text"
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Brief summary of your question"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="hp-cat" className="label-micro mb-1 block">Topic</label>
                  <select
                    id="hp-cat"
                    value={ticketCategory}
                    onChange={(e) => setTicketCategory(e.target.value)}
                    className="input-field"
                  >
                    {isAdmin ? (
                      <>
                        <option value="Inventory & Operations">Inventory &amp; Operations</option>
                        <option value="Security & Access">Security &amp; Access</option>
                        <option value="Customer Escalation">Customer Escalation</option>
                        <option value="Technical Issue">Technical Issue</option>
                      </>
                    ) : (
                      <>
                        <option value="Orders & Delivery">Orders &amp; Delivery</option>
                        <option value="Returns & Exchanges">Returns &amp; Exchanges</option>
                        <option value="Loyalty Points & Wallet">Loyalty Points &amp; Wallet</option>
                        <option value="Account & Security">Account &amp; Security</option>
                      </>
                    )}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="hp-msg" className="label-micro mb-1 block">Message *</label>
                <textarea
                  id="hp-msg"
                  rows={3}
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Describe how we can help..."
                  className="input-field resize-none"
                />
              </div>

              {ticketError && (
                <p className="text-xs font-semibold text-[#991B1B]">{ticketError}</p>
              )}
              {lastTicketId && (
                <p className="border border-[#166534] bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#166534]">
                  Ticket <strong className="font-mono">{lastTicketId}</strong> submitted successfully. Our team will respond shortly.
                </p>
              )}

              <button type="submit" className="btn-primary py-2.5 px-6 text-[10px]">
                <Send className="h-3.5 w-3.5" />
                <span>Submit Support Request</span>
              </button>
            </form>

            {/* Recent Tickets */}
            {visibleTickets.length > 0 && (
              <div>
                <p className="label-micro mb-3">
                  {isAdmin ? `All Submitted Tickets (${visibleTickets.length})` : `My Tickets (${visibleTickets.length})`}
                </p>
                <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] bg-white">
                  {visibleTickets.map((t) => (
                    <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs">
                      <div>
                        <p className="font-bold text-black">
                          <span className="font-mono text-[#767677]">{t.id}</span> &middot; {t.subject}
                        </p>
                        <p className="text-[11px] text-[#767677]">
                          {t.category} &middot; {t.author} &middot; {t.date}
                        </p>
                      </div>
                      <span className="border border-black bg-[#F5F5F5] px-2 py-0.5 text-[10px] font-bold uppercase text-black">
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
