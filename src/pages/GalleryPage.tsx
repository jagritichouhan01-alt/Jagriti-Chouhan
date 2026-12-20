import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Play,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CMS_GALLERY_CATEGORIES } from '../data/cmsDefaults';
import type { GalleryCategory, GalleryMediaItem, PageContent } from '../types/cms';
import { FoodImage } from '../components/FoodImage';

interface GalleryPageProps {
  page: PageContent;
  items: GalleryMediaItem[];
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ page, items: allItems }) => {
  const [filter, setFilter] = useState<'All Photos' | GalleryCategory>('All Photos');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const visibleItems = [...allItems]
    .filter((g) => g.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const items =
    filter === 'All Photos'
      ? visibleItems
      : visibleItems.filter((g) => g.category === filter);

  useEffect(() => {
    if (selectedIndex === null) {
      setZoomed(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight' && items.length > 0) {
        setZoomed(false);
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      }
      if (e.key === 'ArrowLeft' && items.length > 0) {
        setZoomed(false);
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, items.length]);

  const activeItem = selectedIndex !== null ? items[selectedIndex] : null;
  const filterTabs: ('All Photos' | GalleryCategory)[] = ['All Photos', ...CMS_GALLERY_CATEGORIES];

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="royal-hero-bg text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <p className="text-xs sm:text-sm font-semibold text-[#F7C928]">
            {page.englishHeading}
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {page.mainHeading}
          </h1>
          <p
            className="text-lg sm:text-2xl font-bold text-[#FFE875]"
            style={{ fontFamily: 'var(--font-hindi)' }}
          >
            {page.hindiHeading}
          </p>
          <p className="text-sm sm:text-base text-white/90">{page.subheading}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div
          role="tablist"
          aria-label="Gallery categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-10 sm:justify-center sm:flex-wrap"
        >
          {filterTabs.map((cat) => {
            const isActive = filter === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => {
                  setFilter(cat);
                  setSelectedIndex(null);
                  setZoomed(false);
                }}
                className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#B50912] text-white shadow-sm ring-1 ring-[#F7C928]/60'
                    : 'bg-[#FFF9EF] text-[#241E1E] border border-[#171313]/12 hover:border-[#B50912] hover:text-[#B50912]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl bg-[#FFF9EF] border border-[#171313]/10 p-12 text-center">
            <p className="text-lg font-bold text-[#171313]">No media in this category yet</p>
            <p className="text-sm text-[#554D4D] mt-1">
              Upload photos or videos anytime from the Admin Panel → Gallery Manager.
            </p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {items.map((media, idx) => (
              <button
                key={media.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="group block w-full break-inside-avoid relative rounded-2xl overflow-hidden bg-[#171313] shadow-sm hover:shadow-xl transition-all duration-200 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B50912] focus-visible:ring-offset-2"
              >
                <div className={idx % 3 === 2 ? 'aspect-[16/10]' : 'aspect-[4/3]'}>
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
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#171313]/85 via-[#171313]/15 to-transparent flex flex-col justify-end p-5">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#F7C928]">{media.category}</p>
                      <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                        {media.title}
                      </h2>
                      <p
                        className="text-xs text-white/80"
                        style={{ fontFamily: 'var(--font-hindi)' }}
                      >
                        {media.hindiTitle}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center group-hover:bg-[#F7C928] group-hover:text-[#171313] transition-colors shrink-0">
                      {media.mediaType === 'video' ? (
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Expand className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {activeItem && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#171313]/94 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setSelectedIndex(null)}
        >
          <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
            {activeItem.mediaType === 'image' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                className="w-11 h-11 rounded-full bg-white/15 hover:bg-[#F7C928] hover:text-[#171313] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close lightbox"
              className="w-11 h-11 rounded-full bg-white/15 hover:bg-[#B50912] text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed(false);
                  setSelectedIndex((selectedIndex - 1 + items.length) % items.length);
                }}
                aria-label="Previous item"
                className="absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-[#F7C928] hover:text-[#171313] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed(false);
                  setSelectedIndex((selectedIndex + 1) % items.length);
                }}
                aria-label="Next item"
                className="absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-[#F7C928] hover:text-[#171313] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full rounded-2xl overflow-hidden bg-[#171313] ring-1 ring-[#F7C928]/45 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/10] bg-black overflow-hidden flex items-center justify-center">
              {activeItem.mediaType === 'video' ? (
                <video
                  src={activeItem.url}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              ) : (
                <div
                  onClick={() => setZoomed((z) => !z)}
                  className={`w-full h-full transition-transform duration-300 cursor-zoom-in ${
                    zoomed ? 'scale-[1.75] cursor-zoom-out' : 'scale-100'
                  }`}
                >
                  <FoodImage
                    src={activeItem.url}
                    alt={activeItem.title}
                    fallbackTitle={activeItem.title}
                    loading="eager"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
            </div>
            <div className="p-5 border-t border-white/10">
              <p className="text-xs font-semibold text-[#F7C928]">
                {activeItem.category} · {selectedIndex + 1} / {items.length}
              </p>
              <h3 className="text-lg font-bold text-white">{activeItem.title}</h3>
              <p className="text-sm text-white/80 mt-0.5">{activeItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
