import React, { useState, useEffect } from 'react';
import { Menu, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import type { AppRoute, DesignSettings } from '../types/cms';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  currentPath: AppRoute;
  cartCount: number;
  customLogoUrl: string | null;
  design: DesignSettings;
  onNavigate: (to: string) => void;
  onOpenCart: () => void;
  onOrderNow: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  cartCount,
  customLogoUrl,
  design,
  onNavigate,
  onOpenCart,
  onOrderNow,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header
      style={{ backgroundColor: design.headerBgColor }}
      className={`${design.headerSticky ? 'sticky top-0 z-40' : 'relative z-40'} w-full transition-shadow duration-200 ${
        scrolled ? 'shadow-md shadow-[#171313]/10' : 'shadow-sm shadow-[#171313]/5'
      }`}
    >
      <div
        className="h-[3px] w-full"
        style={{
          background: `linear-gradient(90deg, ${design.primaryColor}, ${design.secondaryColor}, ${design.primaryColor})`,
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[74px] flex items-center justify-between gap-4 lg:gap-8">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B50912] rounded-lg whitespace-nowrap shrink-0"
          aria-label="Rajveer Momos Home"
        >
          <BrandLogo customLogoUrl={customLogoUrl} size="sm" variant="light" />
        </a>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 lg:gap-7">
          {design.navItems.map((link) => {
            const isActive = currentPath === link.path;
            return (
              <a
                key={link.path}
                href={link.path}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, link.path)}
                style={{ color: isActive ? design.primaryColor : design.textColor }}
                className={`text-sm font-bold tracking-wide transition-colors duration-150 whitespace-nowrap shrink-0 relative py-1.5 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2.5px] after:rounded-full after:bg-[#F7C928] after:transition-all after:duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B50912] rounded-sm ${
                  isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <a
            href="/admin"
            onClick={(e) => handleLinkClick(e, '/admin')}
            aria-label="Open Super Admin Panel"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#171313]/15 bg-[#FFF9EF] text-[#171313] hover:border-[#B50912] hover:text-[#B50912] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#B50912]" aria-hidden="true" />
            <span>Admin Panel</span>
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart with ${cartCount} items`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#B50912]/25 bg-white text-[#171313] hover:border-[#B50912] hover:text-[#B50912] transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#B50912] text-white text-[11px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOrderNow}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full gold-gradient text-[#171313] text-sm font-extrabold tracking-tight shadow-sm hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {design.headerCtaText}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#171313] hover:bg-[#FFF9EF] cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#171313]/10 bg-white shadow-lg">
          <nav aria-label="Mobile navigation" className="px-4 py-4 flex flex-col gap-1">
            {design.navItems.map((link) => {
              const isActive = currentPath === link.path;
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLinkClick(e, link.path)}
                  className={`px-3.5 py-3 rounded-xl text-base font-bold transition-colors ${
                    isActive
                      ? 'bg-[#B50912] text-white'
                      : 'text-[#171313] hover:bg-[#FFF9EF] hover:text-[#B50912]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="/admin"
              onClick={(e) => handleLinkClick(e, '/admin')}
              className="px-3.5 py-3 rounded-xl text-base font-bold text-[#B50912] bg-[#FFF9EF] flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Panel
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOrderNow();
              }}
              className="mt-3 w-full py-3 rounded-full gold-gradient text-[#171313] font-extrabold text-base cursor-pointer"
            >
              {design.headerCtaText}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
