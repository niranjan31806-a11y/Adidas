import { MotionConfig } from 'framer-motion';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import SearchOverlay from './components/SearchOverlay';
import HeroSection from './components/HeroSection';
import CatalogSection from './components/CatalogSection';
import ReviewsSection from './components/ReviewsSection';
import ProductDetailPage from './components/ProductDetailPage';
import WishlistPage from './components/WishlistPage';
import OffersPage from './components/OffersPage';
import SettingsPage from './components/SettingsPage';
import CheckoutPage from './components/CheckoutPage';
import OrderSuccessPage from './components/OrderSuccessPage';
import CustomerLoginPage from './components/CustomerLoginPage';
import AdminLoginPage from './components/AdminLoginPage';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import ToastStack from './components/ToastStack';
import ErrorBoundary from './components/ErrorBoundary';

function StorefrontShell() {
  const { activeView, currentUser, settings, navigateTo } = useStore();

  const themeClass =
    settings?.surfaceTheme === 'slate'
      ? 'theme-slate'
      : settings?.surfaceTheme === 'stone'
      ? 'theme-stone'
      : 'theme-white';
  const scaleClass =
    settings?.textScale === 'compact'
      ? 'scale-compact'
      : settings?.textScale === 'comfortable'
      ? 'scale-comfortable'
      : '';
  const cornerClass = settings?.cornerStyle === 'subtle' ? 'corners-subtle' : '';

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return (
          <div key="view-home" className="animate-page-in">
            <HeroSection />
            <div className="border-t border-[#CFD1D4] bg-white">
              <CatalogSection titleOverride="All Products" compactHeader />
            </div>
            <ReviewsSection />
          </div>
        );

      case 'shop':
        return (
          <div key="view-shop" className="animate-page-in">
            <CatalogSection />
            <ReviewsSection />
          </div>
        );

      case 'product':
        return (
          <div key="view-product" className="animate-page-in">
            <ProductDetailPage />
          </div>
        );

      case 'wishlist':
        return <WishlistPage key="view-wishlist" />;

      case 'offers':
        return <OffersPage key="view-offers" />;

      case 'settings':
        return <SettingsPage key="view-settings" />;

      case 'checkout':
        return <CheckoutPage key="view-checkout" />;

      case 'order-success':
        return <OrderSuccessPage key="view-order-success" />;

      case 'login-user':
      case 'login':
        return (
          <div key="view-login-user" className="animate-page-in">
            <CustomerLoginPage />
          </div>
        );

      case 'login-admin':
        return (
          <div key="view-login-admin" className="animate-page-in">
            <AdminLoginPage />
          </div>
        );

      case 'account':
        return (
          <div key="view-account" className="animate-page-in">
            {currentUser ? <UserDashboard /> : <CustomerLoginPage />}
          </div>
        );

      case 'admin':
        return (
          <div key="view-admin" className="animate-page-in">
            {currentUser?.role === 'admin' ? <AdminDashboard /> : <AdminLoginPage />}
          </div>
        );

      default:
        return (
          <div key="view-home-default" className="animate-page-in">
            <HeroSection />
            <div className="border-t border-[#CFD1D4] bg-white">
              <CatalogSection titleOverride="All Products" compactHeader />
            </div>
            <ReviewsSection />
          </div>
        );
    }
  };

  return (
    <MotionConfig reducedMotion={settings?.reducedMotion ? 'always' : 'user'}>
      <div
        className={`flex min-h-screen flex-col text-[#1A1A1A] ${themeClass} ${scaleClass} ${cornerClass} ${
          settings?.highContrast ? 'high-contrast-mode' : ''
        }`}
      >
        <Navbar />
        <SearchOverlay />

        <main className="flex-1">
          <ErrorBoundary onReset={() => navigateTo('home')}>
            {renderView()}
          </ErrorBoundary>
        </main>

        <Footer />
        <CartDrawer />
        <ToastStack />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StorefrontShell />
    </StoreProvider>
  );
}
