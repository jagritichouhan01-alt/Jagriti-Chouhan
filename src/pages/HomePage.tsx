import React from 'react';
import {
  ArrowRight,
  Flame,
  Leaf,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { CMS_IMAGES } from '../data/cmsDefaults';
import type { CmsSection, MenuProduct, PublicSitePayload } from '../types/cms';
import type { CartEntry } from '../components/CartDrawer';
import { ContactSection } from '../components/ContactSection';
import { FoodImage } from '../components/FoodImage';
import { OfferBanner } from '../components/OfferBanner';
import { getUnitPrice, safeHref } from '../utils/safeUrl';

interface HomePageProps {
  site: PublicSitePayload;
  cart: CartEntry[];
  onNavigate: (to: string) => void;
  onAddToCart: (item: MenuProduct) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOrderNowItem: (item: MenuProduct) => void;
  onOrderNowGlobal: () => void;
  onNotify: (msg: string) => void;
}

const SPECIALTY_CARDS = [
  {
    title: 'Steamed Momos',
    hindi: 'गरमा-गरम स्टीम्ड मोमोज',
    image: CMS_IMAGES.steamed,
    category: 'Steamed Momos',
  },
  {
    title: 'Fried Momos',
    hindi: 'क्रिस्पी फ्राइड मोमोज',
    image: CMS_IMAGES.fried,
    category: 'Fried Momos',
  },
  {
    title: 'Kurkure Momos',
    hindi: 'रॉयल कुरकुरे मोमोज',
    image: CMS_IMAGES.kurkure,
    category: 'Kurkure Momos',
  },
  {
    title: 'Special & Paneer Momos',
    hindi: 'स्पेशल पनीर तंदूरी मोमोज',
    image: CMS_IMAGES.paneerSpecial,
    category: 'Special Momos',
  },
];

const WHY_CHOOSE = [
  {
    title: 'Fresh Food',
    hindi: '100% शुद्ध एवं ताज़ा',
    desc: 'Steamed, fried, and plated fresh for every order so every momo arrives piping hot.',
    icon: Flame,
  },
  {
    title: 'Quality Ingredients',
    hindi: 'शुद्ध सामग्री',
    desc: 'Crisp daily vegetables, soft fresh paneer, and balanced aromatic house spices.',
    icon: Leaf,
  },
  {
    title: 'Hygienic Preparation',
    hindi: 'स्वच्छ तैयारी',
    desc: 'Clean, attentive kitchen practices built around care and customer trust.',
    icon: ShieldCheck,
  },
  {
    title: 'Delicious Taste',
    hindi: 'बेहतरीन स्वाद',
    desc: 'Paired with signature spicy red chili-garlic and cooling green mint chutneys.',
    icon: Sparkles,
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  site,
  cart,
  onNavigate,
  onAddToCart,
  onUpdateQty,
  onOrderNowItem,
  onOrderNowGlobal,
  onNotify,
}) => {
  const { pages, menu, gallery, reviews, settings, offer } = site;
  const page = pages.home;

  const sortedSections = [...page.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const visibleMenu = [...menu].sort((a, b) => a.displayOrder - b.displayOrder);
  const featuredCandidates = visibleMenu.filter((item) => item.isBestSeller || item.isFeatured);
  const bestSellers = (featuredCandidates.length > 0 ? featuredCandidates : visibleMenu).slice(0, 6);

  const previewGallery = [...gallery]
    .filter((g) => g.visible)
    .sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return a.displayOrder - b.displayOrder;
    })
    .slice(0, 4);

  const approvedReviews = reviews.filter((r) => r.approved);

  const getQtyInCart = (id: string) =>
    cart.find((entry) => entry.item.id === id)?.quantity ?? 0;

  const renderSection = (section: CmsSection) => {
    if (section.isCustom) {
      return (
        <section
          key={section.id}
          className="py-16 sm:py-20 bg-[#FFF9EF] border-y border-[#F7C928]/25"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className={section.imageUrl ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 text-center max-w-3xl mx-auto space-y-4'}>
              {section.subtitle && (
                <p className="text-sm font-semibold text-[#B50912]">{section.subtitle}</p>
              )}
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313] tracking-tight">
                {section.title}
              </h2>
              {section.hindiTitle && (
                <p
                  className="text-lg font-bold text-[#B50912]"
                  style={{ fontFamily: 'var(--font-hindi)' }}
                >
                  {section.hindiTitle}
                </p>
              )}
              {section.body && (
                <p className="text-base text-[#554D4D] leading-relaxed whitespace-pre-line">
                  {section.body}
                </p>
              )}
              {section.buttonText && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(safeHref(section.buttonLink, '/menu'))}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full gold-gradient text-[#171313] font-extrabold text-sm hover:brightness-105 cursor-pointer"
                  >
                    <span>{section.buttonText}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            {section.imageUrl && (
              <div className="lg:col-span-5">
                <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-[#171313] shadow-lg ring-2 ring-[#F7C928]/40">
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
      case 'welcome':
        return (
          <section
            key={section.id}
            className="py-16 sm:py-20 bg-[#FFF9EF] border-b border-[#F7C928]/30"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
              {section.subtitle && (
                <p className="text-sm font-semibold text-[#B50912]">{section.subtitle}</p>
              )}
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313] tracking-tight">
                {section.title}
              </h2>
              {section.hindiTitle && (
                <p
                  className="text-sm font-bold text-[#B50912]"
                  style={{ fontFamily: 'var(--font-hindi)' }}
                >
                  {section.hindiTitle}
                </p>
              )}
              {section.body && (
                <p
                  className="text-base sm:text-lg text-[#241E1E] leading-relaxed"
                  style={{ fontFamily: 'var(--font-hindi)' }}
                >
                  {section.body}
                </p>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(safeHref(section.buttonLink, '/about'))}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#B50912] hover:text-[#8B060D] underline underline-offset-4 cursor-pointer"
                >
                  <span>{section.buttonText || 'Read Our Story & About Us'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        );

      case 'specialties':
        return (
          <section key={section.id} className="py-16 sm:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-sm font-semibold text-[#B50912] mb-1.5">
                    {section.subtitle || 'Our Specialties'}
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313] tracking-tight">
                    {section.title}
                  </h2>
                  {section.body && (
                    <p className="text-sm text-[#554D4D] mt-1">{section.body}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 text-sm font-bold text-[#B50912] hover:underline cursor-pointer"
                >
                  <span>View Full Menu</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {SPECIALTY_CARDS.map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() =>
                      onNavigate(`/menu?category=${encodeURIComponent(card.category)}`)
                    }
                    className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#171313] text-left shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer"
                  >
                    <FoodImage
                      src={card.image}
                      alt={card.title}
                      fallbackTitle={card.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#171313]/90 via-[#171313]/25 to-transparent p-5 flex flex-col justify-end">
                      <h3 className="text-lg font-bold text-white leading-snug">{card.title}</h3>
                      <p
                        className="text-xs font-medium text-[#F7C928] mt-0.5"
                        style={{ fontFamily: 'var(--font-hindi)' }}
                      >
                        {card.hindi}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        );

      case 'bestsellers':
        return (
          <section
            key={section.id}
            className="py-16 sm:py-20 bg-[#FFF9EF] border-y border-[#171313]/5"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-sm font-semibold text-[#B50912] mb-1.5">
                    {section.subtitle || 'Customer Favourites'}
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313] tracking-tight">
                    {section.title}
                  </h2>
                  {section.body && (
                    <p className="text-sm text-[#554D4D] mt-1">{section.body}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-[#B50912] hover:bg-[#8B060D] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  See All Dishes
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bestSellers.map((item) => {
                  const qty = getQtyInCart(item.id);
                  const unitPrice = getUnitPrice(item);
                  const hasDiscount =
                    item.price !== null &&
                    item.discountPrice !== null &&
                    item.discountPrice > 0 &&
                    item.discountPrice < item.price;
                  const unavailable = item.stockStatus !== 'available';

                  return (
                    <article
                      key={item.id}
                      className="bg-white rounded-2xl overflow-hidden border border-[#171313]/8 shadow-sm hover:shadow-lg transition-all flex flex-col"
                    >
                      <div className="relative aspect-[4/3] bg-[#171313] overflow-hidden">
                        <FoodImage
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className={`w-full h-full object-cover ${unavailable ? 'opacity-65 grayscale-[35%]' : ''}`}
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                          {item.isBestSeller && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F7C928] text-[#171313] text-[11px] font-extrabold shadow-sm">
                              Best Seller
                            </span>
                          )}
                          {item.stockStatus === 'out_of_stock' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#171313]/90 text-white text-[11px] font-bold">
                              Out of Stock
                            </span>
                          )}
                          {item.stockStatus === 'unavailable' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#171313]/90 text-white text-[11px] font-bold">
                              Unavailable
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <p className="text-xs font-semibold text-[#B50912]">{item.category}</p>
                        <h3 className="text-lg font-bold text-[#171313] mt-1">{item.name}</h3>
                        <p
                          className="text-xs text-[#7A6B6B]"
                          style={{ fontFamily: 'var(--font-hindi)' }}
                        >
                          {item.hindiName}
                        </p>
                        <div className="mt-4 pt-3 border-t border-[#171313]/8 flex items-baseline gap-2 flex-1 items-end">
                          {unitPrice !== null ? (
                            <>
                              <span className="text-xl font-extrabold text-[#171313] tabular-nums">
                                ₹{unitPrice}
                              </span>
                              {hasDiscount && (
                                <span className="text-sm text-[#7A6B6B] line-through tabular-nums">
                                  ₹{item.price}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-xs font-semibold text-[#B50912]">
                              Price set in Admin Panel
                            </span>
                          )}
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                          {unavailable ? (
                            <div className="col-span-2 py-2.5 text-center rounded-xl bg-[#FAF7F5] border border-[#171313]/10 text-xs font-bold text-[#554D4D]">
                              {item.stockStatus === 'out_of_stock'
                                ? 'Currently Out of Stock'
                                : 'Currently Unavailable'}
                            </div>
                          ) : (
                            <>
                              {qty === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => onAddToCart(item)}
                                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#B50912] text-[#B50912] hover:bg-[#B50912] hover:text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                                  <span>Add to Cart</span>
                                </button>
                              ) : (
                                <div className="inline-flex items-center justify-between rounded-xl border border-[#B50912] bg-[#FFF8DD] px-1.5 py-1">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.id, -1)}
                                    aria-label={`Decrease quantity of ${item.name}`}
                                    className="w-7 h-7 rounded-md bg-white text-[#B50912] flex items-center justify-center cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="text-sm font-bold tabular-nums">{qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.id, 1)}
                                    aria-label={`Increase quantity of ${item.name}`}
                                    className="w-7 h-7 rounded-md bg-[#B50912] text-white flex items-center justify-center cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => onOrderNowItem(item)}
                                className="py-2.5 px-3 rounded-xl gold-gradient text-[#171313] font-bold text-xs sm:text-sm hover:brightness-105 cursor-pointer whitespace-nowrap"
                              >
                                Order Now
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'why_choose':
        return (
          <section key={section.id} className="py-16 sm:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <p className="text-sm font-semibold text-[#B50912] mb-1.5">
                  {section.subtitle || 'Our Promise'}
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313]">
                  {section.title}
                </h2>
                {section.body && (
                  <p className="text-sm text-[#554D4D] mt-2">{section.body}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {WHY_CHOOSE.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="rounded-2xl bg-[#FFF9EF] border border-[#F7C928]/45 p-6 text-center hover:-translate-y-1 transition-transform"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[#B50912] text-[#F7C928] flex items-center justify-center mx-auto mb-4">
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-bold text-[#171313]">{card.title}</h3>
                      <p
                        className="text-xs font-semibold text-[#B50912] mt-0.5"
                        style={{ fontFamily: 'var(--font-hindi)' }}
                      >
                        {card.hindi}
                      </p>
                      <p className="text-sm text-[#554D4D] mt-2.5 leading-relaxed">{card.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'special_offer':
        return (
          <OfferBanner
            key={section.id}
            offer={offer}
            onNavigate={onNavigate}
            onOrderNow={onOrderNowGlobal}
          />
        );

      case 'gallery_preview':
        if (previewGallery.length === 0) return null;
        return (
          <section key={section.id} className="py-16 sm:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-sm font-semibold text-[#B50912] mb-1.5">
                    {section.subtitle || 'Taste Preview'}
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313]">
                    {section.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(safeHref(section.buttonLink, '/gallery'))}
                  className="self-start sm:self-auto inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#171313] hover:bg-[#B50912] text-[#F7C928] hover:text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{section.buttonText || 'View Gallery'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {previewGallery.map((media) => (
                  <button
                    key={media.id}
                    type="button"
                    onClick={() => onNavigate('/gallery')}
                    className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#171313] text-left cursor-pointer"
                  >
                    {media.mediaType === 'video' ? (
                      <video
                        src={media.url}
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FoodImage
                        src={media.url}
                        alt={media.title}
                        fallbackTitle={media.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#171313]/85 via-transparent to-transparent p-4 flex flex-col justify-end">
                      <p className="text-sm font-bold text-white">{media.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        );

      case 'visit_us':
        return (
          <React.Fragment key={section.id}>
            {approvedReviews.length > 0 && (
              <section className="py-16 bg-[#FFF9EF] border-t border-[#F7C928]/25">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center max-w-2xl mx-auto mb-10">
                    <p className="text-sm font-semibold text-[#B50912] mb-1">
                      Verified Guest Feedback
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313]">
                      What Customers Say
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {approvedReviews.map((review) => (
                      <article
                        key={review.id}
                        className="rounded-2xl bg-white border border-[#171313]/10 p-6 shadow-sm space-y-3"
                      >
                        <div className="flex items-center gap-0.5 text-[#F7C928]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-[#171313]/15'}`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-[#241E1E] leading-relaxed">
                          “{review.feedback}”
                        </p>
                        <p className="text-sm font-bold text-[#171313]">{review.customerName}</p>
                        {review.verifiedReply && (
                          <div className="rounded-xl bg-[#FFF9EF] border border-[#F7C928]/50 p-3 text-xs text-[#554D4D]">
                            <span className="font-bold text-[#B50912]">Owner Reply: </span>
                            {review.verifiedReply}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}
            <ContactSection
              settings={settings}
              title={section.title}
              subtitle={section.subtitle}
              body={section.body}
              onNavigate={onNavigate}
              onNotify={onNotify}
            />
          </React.Fragment>
        );

      case 'final_cta':
        return (
          <section
            key={section.id}
            className="py-16 sm:py-20 bg-[#B50912] text-white text-center relative overflow-hidden"
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 relative z-10">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {section.title}
              </h2>
              {section.hindiTitle && (
                <p
                  className="text-lg font-medium text-[#FFE875]"
                  style={{ fontFamily: 'var(--font-hindi)' }}
                >
                  “{section.hindiTitle}”
                </p>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    section.buttonLink && section.buttonLink !== '/menu'
                      ? onNavigate(safeHref(section.buttonLink, '/menu'))
                      : onOrderNowGlobal()
                  }
                  className="inline-flex items-center gap-2 px-9 py-4 rounded-full gold-gradient text-[#171313] font-extrabold text-base shadow-xl hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>{section.buttonText || 'Order Now'}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white">
      {/* HERO SECTION */}
      <section className="relative royal-hero-bg text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 w-[460px] h-[460px] rounded-full border border-[#F7C928]/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-[380px] h-[380px] rounded-full border border-[#F7C928]/10"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#FFE875]">
                <MapPin className="w-4 h-4 text-[#F7C928] shrink-0" aria-hidden="true" />
                <span>{settings.addressLine}</span>
                <span aria-hidden="true" className="text-[#F7C928]/60">·</span>
                <span style={{ fontFamily: 'var(--font-hindi)' }}>100% शुद्ध एवं ताज़ा</span>
              </p>

              <h1
                className="text-3xl sm:text-5xl lg:text-[50px] font-extrabold leading-[1.15] tracking-tight text-white"
                style={{ fontFamily: 'var(--font-hindi)' }}
              >
                {page.mainHeading}
              </h1>

              {page.englishHeading && (
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#F7C928] leading-snug">
                  {page.englishHeading}
                </h2>
              )}

              {page.subheading && (
                <p className="text-lg font-bold text-white">{page.subheading}</p>
              )}

              {page.description && (
                <p className="text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
                  {page.description}
                </p>
              )}

              {page.tagline && (
                <p
                  className="text-base font-medium text-[#FFE875] italic"
                  style={{ fontFamily: 'var(--font-hindi)' }}
                >
                  “{page.tagline}”
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-3">
                <button
                  type="button"
                  onClick={() => onNavigate(safeHref(page.ctaPrimaryLink, '/menu'))}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-base border border-[#F7C928]/70 transition-all cursor-pointer whitespace-nowrap"
                >
                  <UtensilsCrossed className="w-4 h-4 text-[#F7C928]" aria-hidden="true" />
                  <span>{page.ctaPrimaryText || 'Explore Our Menu'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!page.ctaSecondaryLink || page.ctaSecondaryLink === '/menu') {
                      onOrderNowGlobal();
                    } else {
                      onNavigate(safeHref(page.ctaSecondaryLink, '/menu'));
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full gold-gradient text-[#171313] font-extrabold text-base shadow-lg shadow-[#171313]/30 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>{page.ctaSecondaryText || 'Order Now'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-[#171313]/55 ring-2 ring-[#F7C928]/55 aspect-[4/3] bg-[#171313]">
                <FoodImage
                  src={page.bannerImageUrl || CMS_IMAGES.steamed}
                  alt="Steaming hot Rajveer Momos served with spicy red and green chutneys"
                  fallbackTitle={settings.businessName}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[22%] left-[34%] w-12 h-20 rounded-full bg-white/30 blur-xl animate-steam-1"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[18%] left-[48%] w-14 h-24 rounded-full bg-white/25 blur-xl animate-steam-2"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#171313]/90 via-[#171313]/45 to-transparent px-5 pt-12 pb-4 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#F7C928]">Official Signature</p>
                    <p className="text-base sm:text-lg font-bold text-white">
                      {page.hindiHeading || 'Steamed Momos & Twin Chutneys'}
                    </p>
                  </div>
                  <span
                    className="text-xs font-bold text-[#171313] bg-[#F7C928] px-3 py-1 rounded-full whitespace-nowrap shrink-0"
                    style={{ fontFamily: 'var(--font-hindi)' }}
                  >
                    ताज़ा गरमा-गरम
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {sortedSections.map(renderSection)}
    </div>
  );
};
