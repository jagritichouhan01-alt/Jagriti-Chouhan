import React from 'react';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Heart,
  Leaf,
  MapPin,
  ShieldCheck,
  Smile,
  Sparkles,
  Target,
} from 'lucide-react';
import { CMS_IMAGES } from '../data/cmsDefaults';
import type { BusinessSettings, CmsSection, PageContent } from '../types/cms';
import { BrandEmblem } from '../components/BrandLogo';
import { FoodImage } from '../components/FoodImage';
import { safeHref } from '../utils/safeUrl';

interface AboutPageProps {
  page: PageContent;
  settings: BusinessSettings;
  onNavigate: (to: string) => void;
}

const COMMITMENTS = [
  {
    title: 'Fresh Ingredients',
    hindi: 'ताज़ी सामग्री',
    desc: 'Every filling is made with crisp daily vegetables, fresh paneer, and aromatic Indian spices.',
    icon: Leaf,
  },
  {
    title: 'Hygienic Food Preparation',
    hindi: 'स्वच्छ तैयारी',
    desc: 'We prioritize clean workspaces, attentive handling, and careful cooking standards for every batch.',
    icon: ShieldCheck,
  },
  {
    title: 'Quality & Taste',
    hindi: 'बेहतरीन स्वाद',
    desc: 'Soft wrappers, rich fillings, and bold red and green chutneys designed for consistent flavour.',
    icon: Sparkles,
  },
  {
    title: 'Customer Satisfaction',
    hindi: 'ग्राहक संतुष्टि',
    desc: 'Friendly service and welcoming hospitality at City Centre, Dhanbad so every guest leaves happy.',
    icon: Smile,
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({
  page,
  settings,
  onNavigate,
}) => {
  const sortedSections = [...page.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const renderSection = (section: CmsSection) => {
    if (section.isCustom) {
      return (
        <section
          key={section.id}
          className="py-16 sm:py-20 bg-[#FFF9EF] border-y border-[#F7C928]/25"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className={section.imageUrl ? 'md:col-span-7 space-y-4' : 'md:col-span-12 text-center space-y-4'}>
              {section.subtitle && (
                <p className="text-sm font-semibold text-[#B50912]">{section.subtitle}</p>
              )}
              <h2 className="text-3xl font-extrabold text-[#171313]">{section.title}</h2>
              {section.body && (
                <p className="text-base text-[#554D4D] leading-relaxed whitespace-pre-line">
                  {section.body}
                </p>
              )}
              {section.buttonText && (
                <button
                  type="button"
                  onClick={() => onNavigate(safeHref(section.buttonLink, '/menu'))}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full gold-gradient text-[#171313] font-extrabold text-sm cursor-pointer"
                >
                  <span>{section.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
            {section.imageUrl && (
              <div className="md:col-span-5">
                <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-[#171313] shadow-lg">
                  <FoodImage
                    src={section.imageUrl}
                    alt={section.title}
                    fallbackTitle={section.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      );
    }

    switch (section.key) {
      case 'story':
        return (
          <section key={section.id} className="py-16 sm:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6 space-y-5">
                <p className="text-sm font-semibold text-[#B50912]">
                  {section.subtitle || 'Our Brand Story'}
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313]">
                  {section.title}
                </h2>
                {section.body && (
                  <p className="text-base text-[#241E1E] leading-relaxed whitespace-pre-line">
                    {section.body}
                  </p>
                )}
                {page.tagline && (
                  <p
                    className="text-lg font-bold text-[#B50912] pt-2"
                    style={{ fontFamily: 'var(--font-hindi)' }}
                  >
                    “{page.tagline}”
                  </p>
                )}
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-3xl overflow-hidden aspect-[4/3] shadow-xl ring-2 ring-[#F7C928]/45 bg-[#171313]">
                  <FoodImage
                    src={section.imageUrl || page.bannerImageUrl || CMS_IMAGES.platter}
                    alt="Assorted Rajveer Momos platter"
                    fallbackTitle="Rajveer Momos Platter"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>
        );

      case 'founder':
        return (
          <section
            key={section.id}
            className="py-16 sm:py-20 bg-[#FFF9EF] border-y border-[#F7C928]/30"
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-3xl bg-white border border-[#171313]/10 p-6 sm:p-10 shadow-sm flex flex-col md:flex-row items-center gap-8">
                <div className="shrink-0 text-center">
                  {settings.founderPhotoUrl ? (
                    <img
                      src={settings.founderPhotoUrl}
                      alt={`Founder ${settings.ownerName}`}
                      referrerPolicy="no-referrer"
                      className="w-36 h-36 sm:w-44 sm:h-44 rounded-full object-cover ring-4 ring-[#F7C928] shadow-lg mx-auto"
                    />
                  ) : (
                    <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#171313] ring-4 ring-[#F7C928] flex flex-col items-center justify-center text-white shadow-lg mx-auto p-4">
                      <BrandEmblem
                        customLogoUrl={settings.customLogoUrl}
                        className="w-16 h-16 mb-1"
                      />
                      <span className="text-[11px] font-semibold text-[#F7C928]">Founder</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3 text-center md:text-left">
                  <p className="text-sm font-semibold text-[#B50912]">
                    {section.subtitle || 'Meet Our Founder'}
                  </p>
                  <h2 className="text-3xl font-extrabold text-[#171313]">
                    {section.title || settings.ownerName}
                  </h2>
                  <p
                    className="text-base font-semibold text-[#B50912]"
                    style={{ fontFamily: 'var(--font-hindi)' }}
                  >
                    {section.hindiTitle ||
                      `${settings.ownerHindiName} · Founder & Owner, ${settings.businessName}`}
                  </p>
                  {section.body && (
                    <p className="text-sm sm:text-base text-[#554D4D] leading-relaxed max-w-xl">
                      {section.body}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        );

      case 'mission_vision':
        return (
          <section key={section.id} className="py-16 sm:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              <div className="rounded-3xl bg-[#171313] text-white p-8 sm:p-10 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#B50912] text-[#F7C928] flex items-center justify-center">
                  <Target className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-extrabold text-[#F7C928]">Our Mission</h2>
                <p className="text-lg text-white/95 leading-relaxed">
                  “{section.subtitle || 'To serve delicious, fresh and hygienic food with care and consistency.'}”
                </p>
              </div>

              <div className="rounded-3xl bg-[#B50912] text-white p-8 sm:p-10 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#171313] text-[#F7C928] flex items-center justify-center">
                  <Compass className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-extrabold text-[#F7C928]">Our Vision</h2>
                <p className="text-lg text-white/95 leading-relaxed">
                  “{section.body || 'To build a trusted and recognizable momo food brand.'}”
                </p>
              </div>
            </div>
          </section>
        );

      case 'commitment':
        return (
          <section
            key={section.id}
            className="py-16 sm:py-20 bg-[#FFF9EF] border-y border-[#171313]/5"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <p className="text-sm font-semibold text-[#B50912] mb-1.5">
                  {section.subtitle || 'Our Quality Commitment'}
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313]">
                  {section.title}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {COMMITMENTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl bg-white border border-[#171313]/10 p-6 shadow-sm hover:-translate-y-1 transition-transform"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[#B50912] text-[#F7C928] flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-bold text-[#171313]">{item.title}</h3>
                      <p
                        className="text-xs font-semibold text-[#B50912] mt-0.5"
                        style={{ fontFamily: 'var(--font-hindi)' }}
                      >
                        {item.hindi}
                      </p>
                      <p className="text-sm text-[#554D4D] mt-2.5 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'location':
        return (
          <section key={section.id} className="py-16 sm:py-20 bg-white">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-3xl bg-[#171313] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#F7C928] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                    {section.title || 'Visit Our Location'}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold">{settings.addressLine}</h2>
                  <p className="text-sm text-white/75 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-[#F7C928]" aria-hidden="true" />
                    <span>100% शुद्ध एवं ताज़ा</span>
                  </p>
                </div>
                <a
                  href={safeHref(
                    settings.mapsUrl,
                    'https://www.google.com/maps/search/?api=1&query=City+Centre+Dhanbad+Jharkhand+India'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full gold-gradient text-[#171313] font-extrabold text-sm hover:brightness-105 whitespace-nowrap shrink-0"
                >
                  <span>{section.buttonText || 'Open in Google Maps'}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>
        );

      case 'cta':
        return (
          <section key={section.id} className="py-16 bg-[#B50912] text-white text-center">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-extrabold">{section.title}</h2>
              <button
                type="button"
                onClick={() => onNavigate(safeHref(section.buttonLink, '/menu'))}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full gold-gradient text-[#171313] font-extrabold text-base hover:brightness-105 cursor-pointer"
              >
                <span>{section.buttonText || 'Explore Our Menu'}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white">
      <section className="royal-hero-bg text-white py-16 sm:py-22 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-4">
          <p className="text-xs sm:text-sm font-semibold text-[#F7C928]">
            {page.englishHeading} · {settings.addressLine}
          </p>
          <h1
            className="text-3xl sm:text-5xl font-extrabold leading-tight"
            style={{ fontFamily: 'var(--font-hindi)' }}
          >
            {page.mainHeading}
          </h1>
          <p className="text-lg sm:text-xl font-semibold text-[#FFE875]">{page.subheading}</p>
        </div>
      </section>

      {sortedSections.map(renderSection)}
    </div>
  );
};
