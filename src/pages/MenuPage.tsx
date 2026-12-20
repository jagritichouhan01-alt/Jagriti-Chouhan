import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  X,
} from 'lucide-react';
import { CMS_MENU_CATEGORIES } from '../data/cmsDefaults';
import type { MenuCategory, MenuProduct, PageContent } from '../types/cms';
import type { CartEntry } from '../components/CartDrawer';
import { FoodImage } from '../components/FoodImage';
import { getUnitPrice } from '../utils/safeUrl';

interface MenuPageProps {
  page: PageContent;
  items: MenuProduct[];
  cart: CartEntry[];
  initialCategory?: string | null;
  onAddToCart: (item: MenuProduct) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOrderNowItem: (item: MenuProduct) => void;
  onOpenCart: () => void;
}

export const MenuPage: React.FC<MenuPageProps> = ({
  page,
  items,
  cart,
  initialCategory,
  onAddToCart,
  onUpdateQty,
  onOrderNowItem,
  onOpenCart,
}) => {
  const validInitial = CMS_MENU_CATEGORIES.includes(initialCategory as MenuCategory)
    ? (initialCategory as MenuCategory)
    : 'All';

  const [activeCategory, setActiveCategory] = useState<'All' | MenuCategory>(validInitial);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (initialCategory && CMS_MENU_CATEGORIES.includes(initialCategory as MenuCategory)) {
      setActiveCategory(initialCategory as MenuCategory);
    }
  }, [initialCategory]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...items]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .filter((item) => {
        const matchesCat = activeCategory === 'All' || item.category === activeCategory;
        const matchesSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.hindiName.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      });
  }, [activeCategory, items, searchQuery]);

  const getQtyInCart = (id: string) =>
    cart.find((c) => c.item.id === id)?.quantity ?? 0;

  const totalItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <div className="bg-[#FFF9EF] min-h-[70vh]">
      <section className="royal-hero-bg text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <p className="text-xs sm:text-sm font-semibold text-[#F7C928]">
            {page.englishHeading} · City Centre, Dhanbad
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {page.mainHeading}
          </h1>
          <p
            className="text-lg sm:text-2xl font-bold text-[#FFE875]"
            style={{ fontFamily: 'var(--font-hindi)' }}
          >
            {page.hindiHeading || page.subheading}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="relative flex-1 max-w-lg">
            <Search
              className="w-4 h-4 text-[#554D4D] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search steamed, fried, paneer, kurkure, platters..."
              aria-label="Search menu items"
              className="w-full pl-11 pr-10 py-3 rounded-full bg-white border border-[#171313]/15 text-sm text-[#171313] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 focus:border-[#B50912]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-[#FFF9EF] flex items-center justify-center text-[#554D4D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {totalItems > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full gold-gradient text-[#171313] text-sm font-extrabold cursor-pointer whitespace-nowrap tabular-nums"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>View Cart ({totalItems})</span>
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-10 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
        >
          {(['All', ...CMS_MENU_CATEGORIES] as const).map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B50912] ${
                  isActive
                    ? 'bg-[#B50912] text-white shadow-md shadow-[#B50912]/25 ring-1 ring-[#F7C928]/60'
                    : 'bg-white text-[#241E1E] border border-[#171313]/12 hover:border-[#B50912] hover:text-[#B50912]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center border border-[#171313]/10 space-y-3">
            <p className="text-lg font-bold text-[#171313]">No matching dishes found</p>
            <p className="text-sm text-[#554D4D]">
              Try clearing your search or switching to another momo category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-2 px-6 py-2.5 rounded-full bg-[#B50912] text-white font-bold text-sm cursor-pointer"
            >
              Show All Menu Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filteredItems.map((item) => {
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
                  className="group bg-white rounded-2xl overflow-hidden border border-[#171313]/8 shadow-sm hover:shadow-xl hover:shadow-[#171313]/10 hover:-translate-y-1 transition-all duration-200 flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-[#171313] overflow-hidden">
                    <FoodImage
                      src={item.image}
                      alt={`${item.name} - Rajveer Momos`}
                      fallbackTitle={item.name}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${unavailable ? 'opacity-65 grayscale-[35%]' : ''}`}
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      <span
                        title="Pure Veg"
                        className="w-5 h-5 rounded-sm bg-white border-2 border-[#B50912] flex items-center justify-center shadow-sm"
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-[#B50912]" />
                      </span>
                      {item.isSpicy && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-sm bg-[#171313]/85 text-[#F7C928] text-[11px] font-semibold">
                          <Flame className="w-3 h-3" aria-hidden="true" />
                          Spicy
                        </span>
                      )}
                      {item.isBestSeller && (
                        <span className="px-2 py-0.5 rounded-sm bg-[#F7C928] text-[#171313] text-[11px] font-extrabold">
                          Best Seller
                        </span>
                      )}
                    </div>
                    {unavailable && (
                      <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#171313]/90 text-white text-[11px] font-bold">
                        {item.stockStatus === 'out_of_stock' ? 'Out of Stock' : 'Unavailable'}
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-[#554D4D] mb-1.5">
                      <span className="font-semibold text-[#B50912]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.servingNote}</span>
                    </div>

                    <h2 className="text-lg font-bold text-[#171313] leading-snug">{item.name}</h2>
                    <p
                      className="text-xs font-medium text-[#7A6B6B] mt-0.5"
                      style={{ fontFamily: 'var(--font-hindi)' }}
                    >
                      {item.hindiName}
                    </p>

                    <p className="text-sm text-[#554D4D] mt-2.5 leading-relaxed flex-1">
                      {item.description}
                    </p>

                    <div className="mt-4 pt-4 border-t border-[#171313]/8 flex items-baseline justify-between gap-2">
                      {unitPrice !== null ? (
                        <>
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-extrabold text-[#171313] tabular-nums">
                              ₹{unitPrice}
                            </span>
                            {hasDiscount && (
                              <span className="text-sm text-[#7A6B6B] line-through tabular-nums">
                                ₹{item.price}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-[#554D4D]">Per plate</span>
                        </>
                      ) : (
                        <span className="text-sm font-semibold text-[#B50912]">
                          Price confirmed on order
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
                              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#B50912] text-[#B50912] bg-white hover:bg-[#B50912] hover:text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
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
                                className="w-8 h-8 rounded-lg bg-white text-[#B50912] hover:bg-[#B50912] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="text-sm font-extrabold text-[#171313] tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="w-8 h-8 rounded-lg bg-[#B50912] text-white hover:bg-[#8B060D] flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => onOrderNowItem(item)}
                            className="inline-flex items-center justify-center py-2.5 px-3 rounded-xl gold-gradient text-[#171313] font-bold text-sm hover:brightness-105 cursor-pointer whitespace-nowrap"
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
        )}
      </section>
    </div>
  );
};
