import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LegalModal } from './components/LegalModal';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_DESIGN_SETTINGS,
  DEFAULT_GALLERY_MEDIA,
  DEFAULT_MENU_PRODUCTS,
  DEFAULT_OFFER_BANNER,
  DEFAULT_PAGES,
  DEFAULT_SEO,
} from './data/cmsDefaults';
import { useRouter } from './hooks/useRouter';
import { AboutPage } from './pages/AboutPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { cmsApi, getAdminToken } from './services/cmsApi';
import type { MenuProduct, PageKey, PublicSitePayload } from './types/cms';

const CART_STORAGE_KEY = 'rajveer_momos_cart_v3';

const INITIAL_SITE_PAYLOAD: PublicSitePayload = {
  pages: DEFAULT_PAGES,
  menu: DEFAULT_MENU_PRODUCTS,
  gallery: DEFAULT_GALLERY_MEDIA,
  reviews: [],
  design: DEFAULT_DESIGN_SETTINGS,
  settings: DEFAULT_BUSINESS_SETTINGS,
  seo: DEFAULT_SEO,
  offer: DEFAULT_OFFER_BANNER,
};

function readCartStorage(): CartEntry[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { route, navigate } = useRouter();

  const [site, setSite] = useState<PublicSitePayload>(INITIAL_SITE_PAYLOAD);
  const [cart, setCart] = useState<CartEntry[]>(() => readCartStorage());
  const [cartOpen, setCartOpen] = useState(false);
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [legalType, setLegalType] = useState<'privacy' | 'terms' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isAdminAuthed, setIsAdminAuthed] = useState(() => Boolean(getAdminToken()));

  const isAdminRoute = route.path === '/admin' || route.path === '/admin/login';

  const refreshPublicSite = useCallback(async () => {
    try {
      const payload = await cmsApi.fetchPublicSite();
      setSite(payload);
      // Sync cart item snapshots with latest published menu pricing/availability
      setCart((prev) =>
        prev
          .map((entry) => {
            const latest = payload.menu.find((m) => m.id === entry.item.id);
            if (!latest || latest.stockStatus !== 'available') return null;
            return { ...entry, item: latest };
          })
          .filter((x): x is CartEntry => x !== null)
      );
    } catch {
      // Keep bundled defaults visible if server is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    void refreshPublicSite();
  }, [refreshPublicSite]);

  // Apply dynamic theme colors and fonts from published CMS DesignSettings
  useEffect(() => {
    const d = site.design;
    const root = document.documentElement;
    root.style.setProperty('--color-royal-red', d.primaryColor);
    root.style.setProperty('--color-gold', d.secondaryColor);
    root.style.setProperty('--color-obsidian', d.darkColor);
    root.style.setProperty('--color-cream', d.creamColor);
    root.style.setProperty(
      '--font-heading',
      `"${d.headingFont}", "Noto Sans Devanagari", system-ui, sans-serif`
    );
    root.style.setProperty(
      '--font-body',
      `"${d.bodyFont}", "Noto Sans Devanagari", system-ui, sans-serif`
    );
  }, [site.design]);

  // Sync per-page SEO title, description, keywords, OpenGraph & canonical metadata
  useEffect(() => {
    if (isAdminRoute) {
      document.title =
        route.path === '/admin/login'
          ? 'Admin Login | Rajveer Momos'
          : 'Super Admin Dashboard | Rajveer Momos';
      return;
    }

    const pageKey: PageKey =
      route.path === '/about'
        ? 'about'
        : route.path === '/menu'
          ? 'menu'
          : route.path === '/gallery'
            ? 'gallery'
            : 'home';
    const seo = site.seo[pageKey] || DEFAULT_SEO[pageKey];
    document.title = seo.title;

    const setMeta = (selector: string, content: string) => {
      if (!content) return;
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', seo.description);
    setMeta('meta[name="keywords"]', seo.keywords);
    setMeta('meta[property="og:title"]', seo.title);
    setMeta('meta[property="og:description"]', seo.description);
    setMeta('meta[name="twitter:title"]', seo.title);
    setMeta('meta[name="twitter:description"]', seo.description);
    if (seo.ogImage) {
      setMeta('meta[property="og:image"]', seo.ogImage);
    }

    if (seo.canonicalUrl) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', seo.canonicalUrl);
    }
  }, [isAdminRoute, route.path, site.seo]);

  // Persist non-sensitive shopping cart in localStorage (never auth tokens)
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Redirect unauthenticated /admin visits to /admin/login
  useEffect(() => {
    if (route.path === '/admin' && !getAdminToken()) {
      setIsAdminAuthed(false);
    }
  }, [route.path]);

  const showToast = useCallback((msg: string) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleAddToCart = (item: MenuProduct) => {
    if (item.stockStatus !== 'available') {
      showToast(`${item.name} is currently unavailable.`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    showToast(`${item.name} added to your cart.`);
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.item.id === itemId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCart((prev) => prev.filter((entry) => entry.item.id !== itemId));
  };

  const handleClearCart = () => setCart([]);

  const handleOrderNowItem = (item: MenuProduct) => {
    if (item.stockStatus !== 'available') {
      showToast(`${item.name} is currently unavailable.`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const handleGlobalOrderNow = () => {
    if (cartCount > 0) {
      setCartOpen(true);
    } else {
      navigate('/menu');
    }
  };

  const renderToast = () =>
    toast ? (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-16 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] px-5 py-3 rounded-full bg-[#171313] text-white text-sm font-medium shadow-2xl ring-1 ring-[#F7C928]/70 flex items-center gap-2"
      >
        <CheckCircle2 className="w-4 h-4 text-[#F7C928] shrink-0" aria-hidden="true" />
        <span className="truncate">{toast}</span>
      </div>
    ) : null;

  // Admin Login Route
  if (route.path === '/admin/login' || (route.path === '/admin' && (!isAdminAuthed || !getAdminToken()))) {
    return (
      <>
        <AdminLoginPage
          customLogoUrl={site.settings.customLogoUrl}
          onLoginSuccess={() => {
            setIsAdminAuthed(true);
            navigate('/admin');
          }}
          onNavigateHome={() => navigate('/')}
        />
        {renderToast()}
      </>
    );
  }

  // Protected Super Admin Dashboard Route
  if (route.path === '/admin') {
    return (
      <>
        <AdminDashboardPage
          onRequireLogin={() => {
            setIsAdminAuthed(false);
            navigate('/admin/login');
          }}
          onViewSite={() => {
            void refreshPublicSite();
            navigate('/');
          }}
          onSiteDataChanged={refreshPublicSite}
          onNotify={showToast}
        />
        {renderToast()}
      </>
    );
  }

  return (
    <div
      style={{ backgroundColor: site.design.backgroundColor, color: site.design.textColor }}
      className="min-h-screen flex flex-col pb-14 sm:pb-0"
    >
      <Header
        currentPath={route.path}
        cartCount={cartCount}
        customLogoUrl={site.settings.customLogoUrl}
        design={site.design}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOrderNow={handleGlobalOrderNow}
      />

      <main className="flex-1">
        {route.path === '/' && (
          <HomePage
            site={site}
            cart={cart}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onOrderNowItem={handleOrderNowItem}
            onOrderNowGlobal={handleGlobalOrderNow}
            onNotify={showToast}
          />
        )}

        {route.path === '/about' && (
          <AboutPage
            page={site.pages.about}
            settings={site.settings}
            onNavigate={navigate}
          />
        )}

        {route.path === '/menu' && (
          <MenuPage
            page={site.pages.menu}
            items={site.menu}
            cart={cart}
            initialCategory={route.categoryParam}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onOrderNowItem={handleOrderNowItem}
            onOpenCart={() => setCartOpen(true)}
          />
        )}

        {route.path === '/gallery' && (
          <GalleryPage page={site.pages.gallery} items={site.gallery} />
        )}
      </main>

      <Footer
        settings={site.settings}
        design={site.design}
        onNavigate={navigate}
        onOrderNow={handleGlobalOrderNow}
        onOpenLegal={(type) => setLegalType(type)}
        onOpenWhatsApp={() => setWaModalOpen(true)}
      />

      <FloatingWhatsApp
        settings={site.settings}
        cartCount={cartCount}
        onOrderNow={handleGlobalOrderNow}
        onNavigate={navigate}
        modalOpen={waModalOpen}
        onCloseModal={() => setWaModalOpen(false)}
        onOpenModal={() => setWaModalOpen(true)}
        onNotify={showToast}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        settings={site.settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onNavigate={navigate}
        onNotify={showToast}
      />

      <LegalModal
        type={legalType}
        businessName={site.settings.businessName}
        addressLine={site.settings.addressLine}
        onClose={() => setLegalType(null)}
      />

      {renderToast()}
    </div>
  );
}
