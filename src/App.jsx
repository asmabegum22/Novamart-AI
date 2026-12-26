import React, { useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { Navbar } from './components/Navbar.jsx';
import { SmartSearchBar } from './components/SmartSearchBar.jsx';
import { Hero } from './components/Hero.jsx';
import { CategoriesSection } from './components/CategoriesSection.jsx';
import { ProductsSection } from './components/ProductsSection.jsx';
import { FeaturesSection } from './components/FeaturesSection.jsx';
import { Footer } from './components/Footer.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { WishlistDrawer } from './components/WishlistDrawer.jsx';
import { QuickViewModal } from './components/QuickViewModal.jsx';
import { CompareModal } from './components/CompareModal.jsx';
import { VisualSearchModal } from './components/VisualSearchModal.jsx';
import { AIAssistantDrawer } from './components/AIAssistantDrawer.jsx';
import { CheckoutModal } from './components/CheckoutModal.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import { MatchTunerModal } from './components/MatchTunerModal.jsx';
import { AdminDashboardModal } from './components/AdminDashboardModal.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';

function AppShell() {
  const {
    quickViewProduct,
    closeQuickView,
    cartOpen,
    setCartOpen,
    wishlistOpen,
    setWishlistOpen,
    compareOpen,
    setCompareOpen,
    visualSearchOpen,
    setVisualSearchOpen,
    assistantOpen,
    setAssistantOpen,
    checkoutOpen,
    setCheckoutOpen,
    authModal,
    setAuthModal,
    matchTunerOpen,
    setMatchTunerOpen,
    adminOpen,
    setAdminOpen,
  } = useStore();

  const anyOverlayOpen = Boolean(
    quickViewProduct ||
      cartOpen ||
      wishlistOpen ||
      compareOpen ||
      visualSearchOpen ||
      assistantOpen ||
      checkoutOpen ||
      authModal ||
      matchTunerOpen ||
      adminOpen
  );

  // Lock body scroll when any modal or drawer is open
  useEffect(() => {
    document.body.style.overflow = anyOverlayOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [anyOverlayOpen]);

  // Global Escape shortcut closes topmost overlay
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (quickViewProduct) closeQuickView();
      else if (checkoutOpen) setCheckoutOpen(false);
      else if (authModal) setAuthModal(null);
      else if (adminOpen) setAdminOpen(false);
      else if (matchTunerOpen) setMatchTunerOpen(false);
      else if (compareOpen) setCompareOpen(false);
      else if (visualSearchOpen) setVisualSearchOpen(false);
      else if (assistantOpen) setAssistantOpen(false);
      else if (cartOpen) setCartOpen(false);
      else if (wishlistOpen) setWishlistOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    quickViewProduct,
    closeQuickView,
    checkoutOpen,
    setCheckoutOpen,
    authModal,
    setAuthModal,
    matchTunerOpen,
    setMatchTunerOpen,
    adminOpen,
    setAdminOpen,
    compareOpen,
    setCompareOpen,
    visualSearchOpen,
    setVisualSearchOpen,
    assistantOpen,
    setAssistantOpen,
    cartOpen,
    setCartOpen,
    wishlistOpen,
    setWishlistOpen,
  ]);

  return (
    <>
      <Navbar />
      <main>
        <SmartSearchBar />
        <Hero />
        <CategoriesSection />
        <ProductsSection />
        <FeaturesSection />
      </main>
      <Footer />

      {/* Drawers & Modals */}
      <CartDrawer />
      <WishlistDrawer />
      <QuickViewModal />
      <CompareModal />
      <VisualSearchModal />
      <AIAssistantDrawer />
      <CheckoutModal />
      <AuthModal />
      <MatchTunerModal />
      <AdminDashboardModal />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
