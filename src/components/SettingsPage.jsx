import { Bell, Sliders, Shield, RotateCcw, User, ArrowRight, Palette, HelpCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#F0F0F0] py-4 last:border-b-0">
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

const SURFACE_THEMES = [
  { id: 'white', name: 'Classic White', swatch: '#FFFFFF', note: 'Crisp pure white canvas' },
  { id: 'slate', name: 'Neutral Slate', swatch: '#F3F4F6', note: 'Soft matte cool grey' },
  { id: 'stone', name: 'Warm Stone', swatch: '#F5F3EF', note: 'Minimal warm off-white' },
];

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    currentUser,
    resetDemoData,
    navigateTo,
  } = useStore();

  return (
    <section className="animate-page-in mx-auto max-w-[1040px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="border-b border-black pb-6">
        <p className="label-micro">Storefront Preferences</p>
        <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-[-0.02em] text-black">
          Settings &amp; Appearance
        </h1>
        <p className="mt-1 text-xs text-[#525252]">
          Customize flat surface themes, typography scale, notifications, and shopping defaults. Every change saves automatically.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        {/* Appearance */}
        <div className="border border-[#E5E5E5] bg-white p-6">
          <h2 className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
            <Palette className="h-4 w-4" /> Appearance (Flat Solid Palette)
          </h2>

          <div className="mt-5">
            <p className="label-micro mb-3">Surface Theme</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SURFACE_THEMES.map((theme) => {
                const active = (settings.surfaceTheme || 'white') === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => updateSettings({ surfaceTheme: theme.id })}
                    className={`flex items-center gap-3 border p-4 text-left transition-colors ${
                      active ? 'border-2 border-black bg-[#F5F5F5]' : 'border-[#D4D4D4] hover:border-black'
                    }`}
                  >
                    <span
                      className="h-8 w-8 shrink-0 border border-black"
                      style={{ backgroundColor: theme.swatch }}
                    />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.06em] text-black">
                        {theme.name}
                      </p>
                      <p className="text-[11px] text-[#525252]">{theme.note}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#F0F0F0] pt-5 sm:grid-cols-2">
            <div>
              <p className="label-micro mb-2.5">Text Scale</p>
              <div className="flex gap-2">
                {[
                  { id: 'compact', label: 'Compact' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'comfortable', label: 'Large' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateSettings({ textScale: opt.id })}
                    className={`flex-1 border py-2 text-[11px] font-bold uppercase tracking-[0.08em] ${
                      (settings.textScale || 'standard') === opt.id
                        ? 'border-black bg-black text-white'
                        : 'border-[#D4D4D4] text-black hover:border-black'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="label-micro mb-2.5">Corner Style</p>
              <div className="flex gap-2">
                {[
                  { id: 'sharp', label: 'Architectural (0px)' },
                  { id: 'subtle', label: 'Subtle (4px)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateSettings({ cornerStyle: opt.id })}
                    className={`flex-1 border py-2 text-[11px] font-bold uppercase tracking-[0.08em] ${
                      (settings.cornerStyle || 'sharp') === opt.id
                        ? 'border-black bg-black text-white'
                        : 'border-[#D4D4D4] text-black hover:border-black'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 border-t border-[#F0F0F0] pt-2">
            <ToggleRow
              label="Reduced Motion"
              description="Minimize slide and hover animations across the storefront."
              checked={Boolean(settings.reducedMotion)}
              onChange={(v) => updateSettings({ reducedMotion: v })}
            />
            <ToggleRow
              label="High-Contrast Borders"
              description="Enhance visual contrast across cards, inputs, and controls."
              checked={Boolean(settings.highContrast)}
              onChange={(v) => updateSettings({ highContrast: v })}
            />
          </div>
        </div>

        {/* Notifications */}
        <div className="border border-[#E5E5E5] bg-white p-6">
          <h2 className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
            <Bell className="h-4 w-4" /> Notifications
          </h2>
          <div className="mt-2">
            <ToggleRow
              label="Order Status Updates"
              description="Confirmation and shipping progress notifications."
              checked={Boolean(settings.orderUpdates)}
              onChange={(v) => updateSettings({ orderUpdates: v })}
            />
            <ToggleRow
              label="Offers & Sale Alerts"
              description="Alerts when promo codes or discounted products are live."
              checked={Boolean(settings.offerAlerts)}
              onChange={(v) => updateSettings({ offerAlerts: v })}
            />
            <ToggleRow
              label="Loyalty Points Alerts"
              description="Notify whenever +50 loyalty points are earned or redeemed."
              checked={Boolean(settings.pointsAlerts)}
              onChange={(v) => updateSettings({ pointsAlerts: v })}
            />
          </div>
        </div>

        {/* Shopping Defaults */}
        <div className="border border-[#E5E5E5] bg-white p-6">
          <h2 className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
            <Sliders className="h-4 w-4" /> Shopping Defaults
          </h2>
          <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-black">Default Delivery Method</p>
              <p className="mt-0.5 text-xs text-[#525252]">
                Pre-selected delivery option at checkout.
              </p>
            </div>
            <select
              value={settings.defaultDelivery || 'standard'}
              onChange={(e) => updateSettings({ defaultDelivery: e.target.value })}
              className="input-field max-w-[240px] py-2 text-xs font-bold"
            >
              <option value="standard">Standard (Free over ₹1,500)</option>
              <option value="express">Express Priority (₹299)</option>
            </select>
          </div>
        </div>

        {/* Store Policies & Help */}
        <div className="border border-[#E5E5E5] bg-white p-6">
          <h2 className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
            <HelpCircle className="h-4 w-4" /> Store Policies &amp; Support
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 text-xs text-[#525252] sm:grid-cols-3">
            <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-4">
              <p className="font-bold uppercase tracking-[0.08em] text-black">Shipping</p>
              <p className="mt-1">Free standard delivery on orders over ₹1,500. Express air arrives in 1–2 business days.</p>
            </div>
            <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-4">
              <p className="font-bold uppercase tracking-[0.08em] text-black">Returns</p>
              <p className="mt-1">30-day complimentary returns and size exchanges on unworn items with tags attached.</p>
            </div>
            <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-4">
              <p className="font-bold uppercase tracking-[0.08em] text-black">Loyalty &amp; Wallet</p>
              <p className="mt-1">Earn +50 points on purchases above ₹1,000 (1 pt = ₹1 off). Pay instantly via ATHLEX Wallet.</p>
            </div>
          </div>
        </div>

        {/* Account Shortcuts */}
        <div className="border border-[#E5E5E5] bg-white p-6">
          <h2 className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
            <User className="h-4 w-4" /> Account &amp; Portals
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigateTo(currentUser.role === 'admin' ? 'admin' : 'account')}
                className="btn-primary py-2.5 text-[10px]"
              >
                <span>Open {currentUser.role === 'admin' ? 'Admin Dashboard' : 'Customer Dashboard'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('login-user')}
                  className="btn-primary py-2.5 text-[10px]"
                >
                  Customer Login
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('login-admin')}
                  className="btn-secondary py-2.5 text-[10px]"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Admin Login</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Reset Demo Data */}
        <div className="border border-[#E5E5E5] bg-[#F5F5F5] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                Reset Demo Data
              </p>
              <p className="mt-1 text-xs text-[#525252]">
                Restore default catalog items, stock counts, activity log, reviews, wallet balance (₹12,000), and loyalty points (150 pts).
              </p>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="btn-secondary shrink-0 py-2.5 text-[10px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
