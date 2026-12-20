import React, { useMemo, useState } from 'react';
import {
  PencilLine,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CMS_IMAGES, CMS_MENU_CATEGORIES } from '../../../data/cmsDefaults';
import type { MediaLibraryItem, MenuCategory, MenuProduct, StockStatus } from '../../../types/cms';
import { cmsApi, fileToDataUrl } from '../../../services/cmsApi';
import { FoodImage } from '../../../components/FoodImage';

interface MenuManagerTabProps {
  menu: MenuProduct[];
  mediaLibrary: MediaLibraryItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const PAGE_SIZE = 8;

const EMPTY_PRODUCT: Partial<MenuProduct> = {
  name: '',
  hindiName: '',
  category: 'Steamed Momos',
  description: '',
  price: null,
  discountPrice: null,
  servingNote: 'Served Hot',
  image: CMS_IMAGES.steamed,
  isFeatured: false,
  isBestSeller: false,
  isSpicy: false,
  stockStatus: 'available',
  displayOrder: 1,
};

export const MenuManagerTab: React.FC<MenuManagerTabProps> = ({
  menu,
  mediaLibrary,
  onRefresh,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | MenuCategory>('All');
  const [sortBy, setSortBy] = useState<'order' | 'name' | 'price'>('order');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Partial<MenuProduct> | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = menu.filter((m) => {
      const catOk = categoryFilter === 'All' || m.category === categoryFilter;
      const qOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.hindiName.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'price') return (a.price ?? 99999) - (b.price ?? 99999);
      return a.displayOrder - b.displayOrder;
    });
  }, [menu, search, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name?.trim()) {
      onNotify('Please enter a product name.');
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await cmsApi.updateProduct(editing.id, editing);
        onNotify(`Updated ${editing.name}.`);
      } else {
        await cmsApi.createProduct({ ...editing, displayOrder: menu.length + 1 });
        onNotify(`Added ${editing.name} to the menu.`);
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: MenuProduct) => {
    try {
      await cmsApi.deleteProduct(item.id);
      await onRefresh();
      onNotify(`Deleted ${item.name}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  const handleQuickImageUpload = async (file: File) => {
    try {
      const dataUrl = await fileToDataUrl(file);
      const { item } = await cmsApi.uploadMedia({
        dataUrl,
        originalName: file.name,
        folder: 'menu',
      });
      setEditing((prev) => (prev ? { ...prev, image: item.url } : prev));
      await onRefresh();
      onNotify('Product image uploaded to Media Library.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Image upload failed.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#554D4D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              className="w-full pl-9 pr-3 py-2 rounded-full border border-[#171313]/15 text-xs"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as 'All' | MenuCategory);
              setPage(1);
            }}
            aria-label="Filter category"
            className="px-3 py-2 rounded-full border border-[#171313]/15 text-xs bg-white"
          >
            <option value="All">All Categories</option>
            {CMS_MENU_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'order' | 'name' | 'price')}
            aria-label="Sort products"
            className="px-3 py-2 rounded-full border border-[#171313]/15 text-xs bg-white"
          >
            <option value="order">Sort: Display Order</option>
            <option value="name">Sort: Name</option>
            <option value="price">Sort: Price</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_PRODUCT, displayOrder: menu.length + 1 })}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#B50912] hover:bg-[#8B060D] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-[#F7C928]" />
          Add New Product
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#171313]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FFF9EF] text-xs font-bold text-[#171313] border-b border-[#171313]/10">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Tags</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171313]/8">
              {paged.map((item) => (
                <tr key={item.id} className="hover:bg-[#FFF9EF]/45">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3 min-w-[200px]">
                      <div className="w-12 h-10 rounded-lg overflow-hidden bg-[#171313] shrink-0">
                        <FoodImage src={item.image} alt={item.name} fallbackTitle={item.name} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#171313] truncate">{item.name}</p>
                        <p className="text-[11px] text-[#554D4D] truncate">{item.hindiName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#241E1E] whitespace-nowrap">{item.category}</td>
                  <td className="py-3 px-4 text-xs font-bold tabular-nums whitespace-nowrap">
                    {item.price !== null ? (
                      <>
                        {item.discountPrice !== null ? (
                          <span>
                            <span className="text-[#B50912]">₹{item.discountPrice}</span>{' '}
                            <span className="line-through text-[#7A6B6B] font-normal">₹{item.price}</span>
                          </span>
                        ) : (
                          `₹${item.price}`
                        )}
                      </>
                    ) : (
                      <span className="text-[#7A6B6B] font-medium">Not set</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold whitespace-nowrap">
                    {item.stockStatus === 'available'
                      ? 'Available'
                      : item.stockStatus === 'out_of_stock'
                        ? 'Out of Stock'
                        : 'Unavailable'}
                  </td>
                  <td className="py-3 px-4 text-[11px] text-[#554D4D] whitespace-nowrap">
                    {[
                      item.isBestSeller ? 'Best Seller' : '',
                      item.isFeatured ? 'Featured' : '',
                      item.isSpicy ? 'Spicy' : '',
                    ]
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFF9EF] border border-[#171313]/12 text-xs font-bold text-[#171313] hover:border-[#B50912] cursor-pointer mr-1.5"
                    >
                      <PencilLine className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="inline-flex items-center p-1.5 rounded-lg bg-white border border-[#171313]/12 text-[#B50912] hover:bg-[#B50912] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#171313]/10 flex items-center justify-between text-xs text-[#554D4D]">
          <span className="tabular-nums">
            Showing {paged.length} of {filtered.length} products
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-[#171313]/15 disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span className="tabular-nums font-bold text-[#171313]">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-[#171313]/15 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-[#171313]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editing.id ? 'Edit Product' : 'Add Product'}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl"
          >
            <div className="px-6 py-4 bg-[#171313] text-white flex items-center justify-between border-b-2 border-[#F7C928]">
              <h3 className="text-lg font-extrabold">
                {editing.id ? 'Edit Menu Product' : 'Add New Menu Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={editing.name || ''}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Hindi Name</label>
                  <input
                    type="text"
                    value={editing.hindiName || ''}
                    onChange={(e) => setEditing({ ...editing, hindiName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <select
                    value={editing.category || 'Steamed Momos'}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as MenuCategory })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm bg-white"
                  >
                    {CMS_MENU_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Stock Status</label>
                  <select
                    value={editing.stockStatus || 'available'}
                    onChange={(e) =>
                      setEditing({ ...editing, stockStatus: e.target.value as StockStatus })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm bg-white"
                  >
                    <option value="available">Available</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="unavailable">Unavailable (Hidden from ordering)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Price (₹ INR — leave blank if unset)</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.price ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        price: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    placeholder="Not set"
                    className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Discount Price (optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.discountPrice ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        discountPrice: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    placeholder="None"
                    className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Serving Note</label>
                  <input
                    type="text"
                    value={editing.servingNote || ''}
                    onChange={(e) => setEditing({ ...editing, servingNote: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Display Order</label>
                  <input
                    type="number"
                    min="1"
                    value={editing.displayOrder ?? 1}
                    onChange={(e) =>
                      setEditing({ ...editing, displayOrder: Number(e.target.value) || 1 })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-sm resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold">Product Image</label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={editing.image || ''}
                    onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                    placeholder="Image URL or select from library"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-[#171313]/15 text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B50912] text-white text-xs font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleQuickImageUpload(f);
                      }}
                    />
                  </label>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
                  {mediaLibrary
                    .filter((m) => m.mimeType.startsWith('image/'))
                    .slice(0, 8)
                    .map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setEditing({ ...editing, image: m.url })}
                        className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 cursor-pointer ${
                          editing.image === m.url ? 'border-[#B50912]' : 'border-transparent'
                        }`}
                        title={m.originalName}
                      >
                        <img src={m.url} alt={m.originalName} className="w-full h-full object-cover" />
                      </button>
                    ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-bold text-[#171313]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.isBestSeller)}
                    onChange={(e) => setEditing({ ...editing, isBestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.isFeatured)}
                    onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  />
                  Featured on Home
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.isSpicy)}
                    onChange={(e) => setEditing({ ...editing, isSpicy: e.target.checked })}
                  />
                  Spicy
                </label>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#FFF9EF] border-t border-[#171313]/10 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 rounded-full bg-white border border-[#171313]/15 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-full gold-gradient text-[#171313] text-xs font-extrabold cursor-pointer"
              >
                {saving ? 'Saving...' : editing.id ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
