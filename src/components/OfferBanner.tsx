import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CMS_IMAGES } from '../data/cmsDefaults';
import type { OfferBannerData } from '../types/cms';
import { safeHref } from '../utils/safeUrl';
import { FoodImage } from './FoodImage';

interface OfferBannerProps {
  offer: OfferBannerData;
  onNavigate: (to: string) => void;
  onOrderNow: () => void;
}

export const OfferBanner: React.FC<OfferBannerProps> = ({
  offer,
  onNavigate,
  onOrderNow,
}) => {
  const target = safeHref(offer.buttonLink, '/menu');
  const isExternal = target.startsWith('http://') || target.startsWith('https://');

  const handleCta = () => {
    if (!offer.buttonLink || target === '/menu') {
      onOrderNow();
      return;
    }
    onNavigate(target);
  };

  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-[#171313] shadow-2xl shadow-[#171313]/20 ring-2 ring-[#F7C928]/50">
          <div className="absolute inset-0">
            <FoodImage
              src={CMS_IMAGES.platter}
              alt="Rajveer Momos special combo platter"
              fallbackTitle="Rajveer Momos Special"
              className="w-full h-full object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#7A050B]/95 via-[#B50912]/88 to-[#171313]/75" />
          </div>

          <div className="relative px-6 py-12 sm:px-12 sm:py-16 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              {offer.eyebrow && (
                <p className="text-xs sm:text-sm font-semibold text-[#F7C928]">
                  {offer.eyebrow}
                </p>
              )}
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
                {offer.heading}
              </h2>
              {offer.subheading && (
                <p
                  className="text-lg sm:text-2xl font-bold text-[#FFE875]"
                  style={{ fontFamily: 'var(--font-hindi)' }}
                >
                  {offer.subheading}
                </p>
              )}
              {offer.offerNote && (
                <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
                  {offer.offerNote}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
              {isExternal ? (
                <a
                  href={target}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full gold-gradient text-[#171313] font-extrabold text-base shadow-lg hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <span>{offer.buttonText || 'Order Now'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleCta}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full gold-gradient text-[#171313] font-extrabold text-base shadow-lg hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>{offer.buttonText || 'Order Now'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
