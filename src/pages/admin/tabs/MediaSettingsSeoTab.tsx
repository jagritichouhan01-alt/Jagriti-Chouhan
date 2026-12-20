import React, { useEffect, useState } from 'react';
import {
  Copy,
  ExternalLink,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BusinessSettings,
  MediaLibraryItem,
  PageKey,
  SeoPageConfig,
} from '../../../types/cms';
import { cmsApi, fileToDataUrl } from '../../../services/cmsApi';

export const MediaLibraryTab: React.FC<{
  mediaLibrary: MediaLibraryItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}> = ({ mediaLibrary, onRefresh, onNotify }) => {
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState<'all' | MediaLibraryItem['folder']>('all');
  const [uploadFolder, setUploadFolder] = useState<MediaLibraryItem['folder']>('general');
  const [uploading, setUploading] = useState(false);

  const filtered = mediaLibrary.filter((m) => {
    const fOk = folderFilter === 'all' || m.folder === folderFilter;
    const qOk = !search.trim() || m.originalName.toLowerCase().includes(search.toLowerCase());
    return fOk && qOk;
  });

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const dataUrl = await fileToDataUrl(file);
        await cmsApi.uploadMedia({
          dataUrl,
          originalName: file.name,
          folder: uploadFolder,
        });
      }
      await onRefresh();
      onNotify(`Uploaded ${files.length} file(s) to Media Library.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-[#554D4D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search media..."
              className="w-full pl-9 pr-3 py-2 rounded-full border border-[#171313]/15 text-xs"
            />
          </div>
          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value as 'all' | MediaLibraryItem['folder'])}
            className="px-3 py-2 rounded-full border border-[#171313]/15 text-xs bg-white"
          >
            <option value="all">All Folders</option>
            <option value="brand">Brand / Logo</option>
            <option value="banners">Banners</option>
            <option value="menu">Menu</option>
            <option value="gallery">Gallery</option>
            <option value="general">General</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value as MediaLibraryItem['folder'])}
            aria-label="Target folder"
            className="px-3 py-2 rounded-full border border-[#171313]/15 text-xs bg-[#FFF9EF]"
          >
            <option value="general">Folder: General</option>
            <option value="brand">Folder: Brand</option>
            <option value="banners">Folder: Banners</option>
            <option value="menu">Folder: Menu</option>
            <option value="gallery">Folder: Gallery</option>
          </select>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B50912] text-white text-xs font-bold cursor-pointer whitespace-nowrap">
            <Upload className="w-4 h-4 text-[#F7C928]" />
            <span>{uploading ? 'Uploading...' : 'Upload Media'}</span>
            <input
              type="file"
              multiple
              disabled={uploading}
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-[#171313]/10 overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] bg-[#171313]">
              {item.mimeType.startsWith('video/') ? (
                <video src={item.url} controls className="w-full h-full object-cover" />
              ) : (
                <img src={item.url} alt={item.originalName} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-3 space-y-2">
              <input
                type="text"
                defaultValue={item.originalName}
                onBlur={async (e) => {
                  if (e.target.value.trim() && e.target.value !== item.originalName) {
                    await cmsApi.updateMedia(item.id, {
                      originalName: e.target.value.trim(),
                      folder: item.folder,
                    });
                    await onRefresh();
                    onNotify('Media renamed.');
                  }
                }}
                aria-label="Media name"
                className="w-full text-xs font-bold text-[#171313] bg-transparent border-b border-transparent focus:border-[#B50912] focus:outline-none truncate"
              />
              <p className="text-[11px] text-[#554D4D] capitalize">
                {item.folder}
                {item.sizeBytes > 0 ? ` · ${Math.round(item.sizeBytes / 1024)} KB` : ''}
              </p>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(item.url).catch(() => {});
                    onNotify('Media URL copied for reuse across any page.');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B50912] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy URL
                </button>
                {item.url.startsWith('/api/media/') && (
                  <button
                    type="button"
                    onClick={async () => {
                      await cmsApi.deleteMedia(item.id);
                      await onRefresh();
                      onNotify('Media deleted.');
                    }}
                    aria-label="Delete media"
                    className="p-1 text-[#B50912] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BusinessSettingsTab: React.FC<{
  settings: BusinessSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}> = ({ settings, onRefresh, onNotify }) => {
  const [form, setForm] = useState<BusinessSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const uploadBrandImage = async (field: 'customLogoUrl' | 'founderPhotoUrl', file: File) => {
    try {
      const dataUrl = await fileToDataUrl(file);
      const { item } = await cmsApi.uploadMedia({
        dataUrl,
        originalName: file.name,
        folder: 'brand',
      });
      setForm((prev) => ({ ...prev, [field]: item.url }));
      await onRefresh();
      onNotify('Image uploaded. Click Save Business Settings to apply live.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await cmsApi.saveSettings(form);
      await onRefresh();
      onNotify('Business settings saved and synced live.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-[#171313]">Business &amp; Contact Settings</h3>
          <p className="text-xs text-[#554D4D]">
            Leave phone, email, or social fields blank until verified.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full gold-gradient text-[#171313] text-xs font-extrabold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1 text-xs font-bold">
          <span>Business Name</span>
          <input
            type="text"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="space-y-1 text-xs font-bold">
          <span>Owner Name</span>
          <input
            type="text"
            value={form.ownerName}
            onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="space-y-1 text-xs font-bold">
          <span>Mobile Number</span>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 XXXXX XXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="space-y-1 text-xs font-bold">
          <span>WhatsApp Number (with country code, e.g. 91XXXXXXXXXX)</span>
          <input
            type="tel"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            placeholder="91XXXXXXXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="space-y-1 text-xs font-bold">
          <span>Business Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Enter verified email"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="space-y-1 text-xs font-bold">
          <span>Opening Hours</span>
          <input
            type="text"
            value={form.hoursNote}
            onChange={(e) => setForm({ ...form, hoursNote: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="sm:col-span-2 space-y-1 text-xs font-bold">
          <span>Business Address</span>
          <input
            type="text"
            value={form.addressLine}
            onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="sm:col-span-2 space-y-1 text-xs font-bold">
          <span>Google Maps Location URL</span>
          <input
            type="url"
            value={form.mapsUrl}
            onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="space-y-1 text-xs font-bold">
          <span>Instagram Profile URL</span>
          <input
            type="url"
            value={form.instagram}
            onChange={(e) => setForm({ ...form, instagram: e.target.value })}
            placeholder="https://instagram.com/..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
        <label className="space-y-1 text-xs font-bold">
          <span>Facebook Page URL</span>
          <input
            type="url"
            value={form.facebook}
            onChange={(e) => setForm({ ...form, facebook: e.target.value })}
            placeholder="https://facebook.com/..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#171313]/10">
        <div className="p-4 rounded-xl bg-[#FFF9EF] border border-[#F7C928]/45 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#171313]">Official Brand Logo</p>
            <p className="text-[11px] text-[#554D4D]">PNG, JPG, WebP</p>
          </div>
          <label className="px-3.5 py-2 rounded-full bg-[#B50912] text-white text-xs font-bold cursor-pointer">
            Upload
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadBrandImage('customLogoUrl', f);
              }}
            />
          </label>
        </div>

        <div className="p-4 rounded-xl bg-[#FFF9EF] border border-[#F7C928]/45 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#171313]">Founder Photo (Jagriti Kumari)</p>
            <p className="text-[11px] text-[#554D4D]">Shown on About Us page</p>
          </div>
          <label className="px-3.5 py-2 rounded-full bg-[#171313] text-[#F7C928] text-xs font-bold cursor-pointer">
            Upload
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadBrandImage('founderPhotoUrl', f);
              }}
            />
          </label>
        </div>
      </div>
    </form>
  );
};

export const SeoManagerTab: React.FC<{
  seo: Record<PageKey, SeoPageConfig>;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}> = ({ seo, onRefresh, onNotify }) => {
  const [activeKey, setActiveKey] = useState<PageKey>('home');
  const [draft, setDraft] = useState<Record<PageKey, SeoPageConfig>>(seo);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(seo);
  }, [seo]);

  const current = draft[activeKey];

  const handleSave = async () => {
    setSaving(true);
    try {
      await cmsApi.saveSeo(draft);
      await onRefresh();
      onNotify('SEO settings saved for all pages.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save SEO.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(['home', 'about', 'menu', 'gallery'] as PageKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setActiveKey(k)}
              className={`px-4 py-2 rounded-full text-xs font-bold capitalize cursor-pointer ${
                activeKey === k ? 'bg-[#B50912] text-white' : 'bg-[#FFF9EF] text-[#171313]'
              }`}
            >
              {k} SEO
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#FFF9EF] border border-[#171313]/15 text-xs font-bold text-[#171313]"
          >
            sitemap.xml
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#FFF9EF] border border-[#171313]/15 text-xs font-bold text-[#171313]"
          >
            robots.txt
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full gold-gradient text-[#171313] text-xs font-extrabold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save SEO
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-4">
          <label className="block space-y-1 text-xs font-bold">
            <span>SEO Page Title</span>
            <input
              type="text"
              value={current.title}
              onChange={(e) =>
                setDraft({ ...draft, [activeKey]: { ...current, title: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
            />
          </label>
          <label className="block space-y-1 text-xs font-bold">
            <span>Meta Description</span>
            <textarea
              rows={3}
              value={current.description}
              onChange={(e) =>
                setDraft({ ...draft, [activeKey]: { ...current, description: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal resize-none"
            />
          </label>
          <label className="block space-y-1 text-xs font-bold">
            <span>Keywords</span>
            <input
              type="text"
              value={current.keywords}
              onChange={(e) =>
                setDraft({ ...draft, [activeKey]: { ...current, keywords: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
            />
          </label>
          <label className="block space-y-1 text-xs font-bold">
            <span>Open Graph Image URL</span>
            <input
              type="text"
              value={current.ogImage}
              onChange={(e) =>
                setDraft({ ...draft, [activeKey]: { ...current, ogImage: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
            />
          </label>
          <label className="block space-y-1 text-xs font-bold">
            <span>Canonical Path / URL</span>
            <input
              type="text"
              value={current.canonicalUrl}
              onChange={(e) =>
                setDraft({ ...draft, [activeKey]: { ...current, canonicalUrl: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm font-normal"
            />
          </label>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-4">
          <h4 className="text-sm font-extrabold text-[#171313]">Social Share Preview</h4>
          <div className="rounded-xl overflow-hidden border border-[#171313]/15">
            {current.ogImage && (
              <div className="aspect-[16/9] bg-[#171313]">
                <img src={current.ogImage} alt="OG preview" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-4 bg-[#FFF9EF] space-y-1">
              <p className="text-[11px] font-semibold text-[#B50912]">rajveermomos.com{current.canonicalUrl}</p>
              <p className="text-sm font-extrabold text-[#171313]">{current.title}</p>
              <p className="text-xs text-[#554D4D]">{current.description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
