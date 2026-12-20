import React from 'react';
import {
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import type { BusinessSettings, DesignSettings } from '../types/cms';
import { safeHref } from '../utils/safeUrl';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  settings: BusinessSettings;
  design: DesignSettings;
  onNavigate: (to: string) => void;
  onOrderNow: () => void;
  onOpenLegal: (type: 'privacy' | 'terms') => void;
  onOpenWhatsApp: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  design,
  onNavigate,
  onOrderNow,
  onOpenLegal,
  onOpenWhatsApp,
}) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const hasSocial = Boolean(settings.instagram.trim() || settings.facebook.trim());

  return (
    <footer
      style={{ backgroundColor: design.darkColor, borderTopColor: design.primaryColor }}
      className="text-white border-t-4"
    >
      <div
        className="h-[2px] w-full"
        style={{
          background: `linear-gradient(90deg, ${design.primaryColor}, ${design.secondaryColor}, ${design.primaryColor})`,
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <a href="/" onClick={(e) => handleNav(e, '/')} aria-label="Rajveer Momos Home">
              <BrandLogo customLogoUrl={settings.customLogoUrl} size="md" variant="dark" />
            </a>
            <p className="text-sm font-medium text-[#F7C928]" style={{ fontFamily: 'var(--font-hindi)' }}>
              “स्वाद ऐसा... कि बार-बार खाने का मन करे...”
            </p>
            <p className="text-sm text-white/75 leading-relaxed">{design.footerDescription}</p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#F7C928] mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {design.navItems.map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => handleNav(e, link.path)}
                    className="hover:text-[#F7C928] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#F7C928] mb-4">Customer Support</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <a
                  href="/#contact"
                  onClick={(e) => handleNav(e, '/#contact')}
                  className="hover:text-[#F7C928] transition-colors"
                >
                  Contact Us
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenWhatsApp}
                  className="inline-flex items-center gap-1.5 hover:text-[#F7C928] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#F7C928]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOrderNow}
                  className="inline-flex items-center gap-1.5 hover:text-[#F7C928] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#F7C928]" aria-hidden="true" />
                  <span>Order Now</span>
                </button>
              </li>
              <li className="pt-2 flex items-center gap-3 text-xs text-white/60">
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-[#F7C928] cursor-pointer"
                >
                  Privacy Policy
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-[#F7C928] cursor-pointer"
                >
                  Terms
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#F7C928] mb-4">Business Location</h3>
            <p className="flex items-start gap-2.5 text-sm text-white/80">
              <MapPin className="w-4 h-4 text-[#F7C928] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{settings.addressLine}</span>
            </p>
            {settings.phone && (
              <p className="flex items-center gap-2.5 text-sm text-white/80">
                <Phone className="w-4 h-4 text-[#F7C928] shrink-0" aria-hidden="true" />
                <a href={safeHref(`tel:${settings.phone}`, '#')} className="hover:text-[#F7C928]">
                  {settings.phone}
                </a>
              </p>
            )}
            {settings.whatsapp && (
              <p className="flex items-center gap-2.5 text-sm text-white/80">
                <MessageCircle className="w-4 h-4 text-[#F7C928] shrink-0" aria-hidden="true" />
                <span>WhatsApp: {settings.whatsapp}</span>
              </p>
            )}
            {hasSocial && (
              <div className="flex items-center gap-3 pt-2">
                {settings.instagram.trim() && (
                  <a
                    href={safeHref(settings.instagram.trim(), '#')}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#B50912] text-[#F7C928] flex items-center justify-center"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {settings.facebook.trim() && (
                  <a
                    href={safeHref(settings.facebook.trim(), '#')}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#B50912] text-[#F7C928] flex items-center justify-center"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p>{design.footerCopyright}</p>
          <a
            href="/admin"
            onClick={(e) => handleNav(e, '/admin')}
            className="inline-flex items-center gap-1.5 text-[#F7C928] font-bold hover:underline"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Super Admin Panel (/admin)</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
