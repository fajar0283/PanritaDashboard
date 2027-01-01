import { useEffect, useState } from 'react';
import { AboutAndClientsSection } from './components/AboutAndClientsSection';
import { AdminDashboard } from './components/AdminDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OrderAndEstimatorSection } from './components/OrderAndEstimatorSection';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { PortfolioSection } from './components/PortfolioSection';
import { ServicesSection } from './components/ServicesSection';
import {
  ServiceCategory,
  STORAGE_KEY_THEME,
  TierIndex,
} from './data/studioData';
import { CloudOrderTracker, testConnection } from './lib/firebase';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_THEME) === 'dark';
    } catch {
      return false;
    }
  });

  const [isAdminView, setIsAdminView] = useState<boolean>(
    () => window.location.hash === '#admin',
  );

  const [tier, setTier] = useState<TierIndex>(0);
  const [serviceCategory, setServiceCategory] = useState<'Semua' | ServiceCategory>('Semua');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('desain-logo');
  const [cart, setCart] = useState<Record<string, number>>({ 'desain-logo::0': 1 });

  const [trackerOpen, setTrackerOpen] = useState(false);
  const [trackerInitialOrder, setTrackerInitialOrder] =
    useState<CloudOrderTracker | null>(null);

  // Startup Firestore connectivity check
  useEffect(() => {
    testConnection();
  }, []);

  // Hash-based routing for #admin view
  useEffect(() => {
    const onHashChange = () => setIsAdminView(window.location.hash === '#admin');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const handleUpdateCart = (key: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[key] ?? 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: nextQty };
    });
  };

  const handleClearCart = () => setCart({});

  const handleOrderCreated = (newOrder: CloudOrderTracker) => {
    setTrackerInitialOrder(newOrder);
    setTrackerOpen(true);
  };

  const handleOpenTracker = () => {
    setTrackerInitialOrder(null);
    setTrackerOpen(true);
  };

  const handleOpenAdmin = () => {
    window.location.hash = 'admin';
    setIsAdminView(true);
    window.scrollTo({ top: 0 });
  };

  const handleExitAdmin = () => {
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setIsAdminView(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <ErrorBoundary>
      {isAdminView ? (
        <AdminDashboard
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((prev) => !prev)}
          onExit={handleExitAdmin}
        />
      ) : (
        <div className="min-h-screen flex flex-col bg-white text-neutral-900 dark:bg-[#0B0C10] dark:text-neutral-100 transition-colors duration-200">
          <Navbar
            darkMode={darkMode}
            onToggleTheme={() => setDarkMode((prev) => !prev)}
            onOpenTracker={handleOpenTracker}
          />

          <main className="flex-1">
            <HeroSection />

            <ServicesSection
              tier={tier}
              onTierChange={setTier}
              category={serviceCategory}
              onCategoryChange={setServiceCategory}
              selectedId={selectedServiceId}
              onSelectService={setSelectedServiceId}
              cart={cart}
              onUpdateCart={handleUpdateCart}
            />

            <PortfolioSection />

            <OrderAndEstimatorSection
              cart={cart}
              onUpdateCart={handleUpdateCart}
              onClearCart={handleClearCart}
              onOrderCreated={handleOrderCreated}
              onOpenTracker={handleOpenTracker}
            />

            <AboutAndClientsSection />
          </main>

          <Footer
            onOpenTracker={handleOpenTracker}
            onOpenAdmin={handleOpenAdmin}
          />

          <OrderTrackerModal
            isOpen={trackerOpen}
            onClose={() => setTrackerOpen(false)}
            initialOrder={trackerInitialOrder}
          />
        </div>
      )}
    </ErrorBoundary>
  );
}
