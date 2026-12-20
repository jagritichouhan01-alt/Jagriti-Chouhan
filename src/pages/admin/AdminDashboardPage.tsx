import React, { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  FolderOpen,
  Globe,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Palette,
  SearchCheck,
  Settings,
  ShoppingBag,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import type { AdminStatePayload } from '../../types/cms';
import { cmsApi } from '../../services/cmsApi';
import { OverviewTab } from './tabs/OverviewTab';
import { PagesEditorTab } from './tabs/PagesEditorTab';
import { MenuManagerTab } from './tabs/MenuManagerTab';
import { GalleryManagerTab } from './tabs/GalleryManagerTab';
import { DesignEditorTab } from './tabs/DesignEditorTab';
import {
  EnquiriesManagerTab,
  OrdersManagerTab,
  ReviewsManagerTab,
} from './tabs/OrdersReviewsTab';
import {
  BusinessSettingsTab,
  MediaLibraryTab,
  SeoManagerTab,
} from './tabs/MediaSettingsSeoTab';

interface AdminDashboardPageProps {
  onRequireLogin: () => void;
  onViewSite: () => void;
  onSiteDataChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pages', label: 'Pages Editor', icon: FileText },
  { id: 'menu', label: 'Menu Manager', icon: UtensilsCrossed },
  { id: 'gallery', label: 'Gallery Manager', icon: Images },
  { id: 'design', label: 'Design & Theme', icon: Palette },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquareText },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'media', label: 'Media Library', icon: FolderOpen },
  { id: 'settings', label: 'Business Settings', icon: Settings },
  { id: 'seo', label: 'SEO Manager', icon: SearchCheck },
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onRequireLogin,
  onViewSite,
  onSiteDataChanged,
  onNotify,
}) => {
  const [state, setState] = useState<AdminStatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadState = useCallback(async () => {
    try {
      const data = await cmsApi.fetchAdminState();
      setState(data);
    } catch {
      onRequireLogin();
    } finally {
      setLoading(false);
    }
  }, [onRequireLogin]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const handleRefresh = useCallback(async () => {
    await loadState();
    await onSiteDataChanged();
  }, [loadState, onSiteDataChanged]);

  const handleLogout = async () => {
    await cmsApi.logoutAdmin();
    onNotify('Signed out securely.');
    onRequireLogin();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9EF] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="text-lg font-extrabold text-[#B50912]">Loading Super Admin Dashboard...</p>
          <p className="text-xs text-[#554D4D]">Verifying your secure session</p>
        </div>
      </div>
    );
  }

  if (!state) return null;

  const activeLabel = SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#FFF9EF] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#171313] text-white shrink-0 border-r border-[#F7C928]/20">
        <div className="p-5 border-b border-white/10">
          <BrandLogo customLogoUrl={state.settings.customLogoUrl} size="sm" variant="dark" />
          <p className="text-[11px] font-bold text-[#F7C928] mt-3">
            Super Admin Dashboard
          </p>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#B50912] text-white ring-1 ring-[#F7C928]/50'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#F7C928]' : 'text-white/60'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <p className="text-xs font-bold text-white truncate">{state.adminUser.displayName}</p>
          <p className="text-[11px] text-white/60 truncate">{state.adminUser.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/10 hover:bg-[#B50912] text-xs font-bold text-white cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Secure Logout
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-[#171313]/70" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[#171313] text-white flex flex-col h-full">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#F7C928]">Rajveer Momos Admin</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                      active ? 'bg-[#B50912] text-white' : 'text-white/80'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl bg-[#B50912] text-xs font-bold text-white"
              >
                Secure Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-[#171313]/10 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg bg-[#FFF9EF] text-[#171313]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold text-[#171313] truncate">{activeLabel}</h1>
              <p className="text-[11px] text-[#554D4D] hidden sm:block">
                Rajveer Momos · {state.settings.ownerName} · {state.settings.addressLine}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onViewSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFF9EF] border border-[#B50912]/25 text-xs font-bold text-[#B50912] hover:bg-[#B50912] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Live Site</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#171313] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 text-[#F7C928]" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewTab state={state} onJump={setActiveTab} onViewSite={onViewSite} />
          )}
          {activeTab === 'pages' && (
            <PagesEditorTab
              draftPages={state.draftPages}
              offer={state.offer}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'menu' && (
            <MenuManagerTab
              menu={state.menu}
              mediaLibrary={state.mediaLibrary}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'gallery' && (
            <GalleryManagerTab
              gallery={state.gallery}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'design' && (
            <DesignEditorTab
              draftDesign={state.draftDesign}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'orders' && (
            <OrdersManagerTab
              orders={state.orders}
              whatsapp={state.settings.whatsapp}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'enquiries' && (
            <EnquiriesManagerTab
              enquiries={state.enquiries}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'reviews' && (
            <ReviewsManagerTab
              reviews={state.reviews}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'media' && (
            <MediaLibraryTab
              mediaLibrary={state.mediaLibrary}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'settings' && (
            <BusinessSettingsTab
              settings={state.settings}
              onRefresh={handleRefresh}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'seo' && (
            <SeoManagerTab seo={state.seo} onRefresh={handleRefresh} onNotify={onNotify} />
          )}
        </main>
      </div>
    </div>
  );
};
