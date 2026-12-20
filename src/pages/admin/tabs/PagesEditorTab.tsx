import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Tablet,
  Trash2,
  X,
} from 'lucide-react';
import type { CmsSection, OfferBannerData, PageContent, PageKey } from '../../../types/cms';
import { cmsApi } from '../../../services/cmsApi';

interface PagesEditorTabProps {
  draftPages: Record<PageKey, PageContent>;
  offer: OfferBannerData;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const PAGE_LIST: { key: PageKey; label: string }[] = [
  { key: 'home', label: 'Home Page (/)' },
  { key: 'about', label: 'About Us (/about)' },
  { key: 'menu', label: 'Our Menu (/menu)' },
  { key: 'gallery', label: 'Gallery (/gallery)' },
];

export const PagesEditorTab: React.FC<PagesEditorTabProps> = ({
  draftPages,
  offer,
  onRefresh,
  onNotify,
}) => {
  const [activeKey, setActiveKey] = useState<PageKey>('home');
  const [localPage, setLocalPage] = useState<PageContent>(draftPages.home);
  const [localOffer, setLocalOffer] = useState<OfferBannerData>(offer);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  useEffect(() => {
    setLocalPage(JSON.parse(JSON.stringify(draftPages[activeKey])));
  }, [activeKey, draftPages]);

  useEffect(() => {
    setLocalOffer(offer);
  }, [offer]);

  const moveSection = (index: number, delta: -1 | 1) => {
    const next = [...localPage.sections];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setLocalPage({
      ...localPage,
      sections: next.map((s, i) => ({ ...s, order: i + 1 })),
    });
  };

  const addCustomSection = () => {
    const newSec: CmsSection = {
      id: `custom-${Date.now()}`,
      key: `custom_${Date.now()}`,
      title: 'New Custom Section',
      hindiTitle: '',
      subtitle: 'Optional subtitle',
      body: 'Write your section content here.',
      imageUrl: '',
      buttonText: '',
      buttonLink: '/menu',
      visible: true,
      order: localPage.sections.length + 1,
      isCustom: true,
    };
    setLocalPage({ ...localPage, sections: [...localPage.sections, newSec] });
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await cmsApi.savePageDraft(activeKey, localPage);
      if (activeKey === 'home') {
        await cmsApi.saveOffer(localOffer);
      }
      await onRefresh();
      onNotify(`Saved draft for ${localPage.label}. Click Publish to push it live.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save draft.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      await cmsApi.savePageDraft(activeKey, localPage);
      if (activeKey === 'home') {
        await cmsApi.saveOffer(localOffer);
      }
      await cmsApi.publishPage(activeKey);
      await onRefresh();
      onNotify(`${localPage.label} published to the live website!`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to publish page.');
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = async () => {
    setSaving(true);
    try {
      await cmsApi.discardPageDraft(activeKey);
      await onRefresh();
      onNotify(`Discarded unpublished draft changes for ${localPage.label}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to discard draft.');
    } finally {
      setSaving(false);
    }
  };

  const previewWidthClass =
    previewDevice === 'mobile'
      ? 'max-w-[390px]'
      : previewDevice === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  return (
    <div className="space-y-6">
      {/* Page selector + Actions bar */}
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {PAGE_LIST.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setActiveKey(p.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeKey === p.key
                  ? 'bg-[#B50912] text-white'
                  : 'bg-[#FFF9EF] text-[#241E1E] border border-[#171313]/12 hover:border-[#B50912]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#171313] text-[#F7C928] text-xs font-bold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview Changes
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleDiscard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#171313]/15 text-[#554D4D] text-xs font-semibold cursor-pointer hover:text-[#B50912]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Discard
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#B50912] text-[#B50912] text-xs font-bold cursor-pointer hover:bg-[#FFF9EF]"
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full gold-gradient text-[#171313] text-xs font-extrabold cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Publish Changes
          </button>
        </div>
      </div>

      {/* Hero Content Form */}
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-4">
        <h3 className="text-base font-extrabold text-[#171313]">
          {localPage.label} — Hero &amp; Banner Content
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#171313] mb-1">Main Heading</label>
            <input
              type="text"
              value={localPage.mainHeading}
              onChange={(e) => setLocalPage({ ...localPage, mainHeading: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171313] mb-1">English Heading</label>
            <input
              type="text"
              value={localPage.englishHeading}
              onChange={(e) => setLocalPage({ ...localPage, englishHeading: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171313] mb-1">Hindi Heading</label>
            <input
              type="text"
              value={localPage.hindiHeading}
              onChange={(e) => setLocalPage({ ...localPage, hindiHeading: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171313] mb-1">Subheading</label>
            <input
              type="text"
              value={localPage.subheading}
              onChange={(e) => setLocalPage({ ...localPage, subheading: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#171313] mb-1">Description</label>
            <textarea
              rows={2}
              value={localPage.description}
              onChange={(e) => setLocalPage({ ...localPage, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171313] mb-1">Tagline</label>
            <input
              type="text"
              value={localPage.tagline}
              onChange={(e) => setLocalPage({ ...localPage, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171313] mb-1">Banner Image URL</label>
            <input
              type="text"
              value={localPage.bannerImageUrl}
              onChange={(e) => setLocalPage({ ...localPage, bannerImageUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171313] mb-1">Primary Button Text</label>
            <input
              type="text"
              value={localPage.ctaPrimaryText}
              onChange={(e) => setLocalPage({ ...localPage, ctaPrimaryText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#171313] mb-1">Primary Button Link</label>
            <input
              type="text"
              value={localPage.ctaPrimaryLink}
              onChange={(e) => setLocalPage({ ...localPage, ctaPrimaryLink: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Special Offer Banner Editor when editing Home Page */}
      {activeKey === 'home' && (
        <div className="bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-4">
          <h3 className="text-base font-extrabold text-[#171313]">Home Special Offer Banner</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={localOffer.eyebrow}
              onChange={(e) => setLocalOffer({ ...localOffer, eyebrow: e.target.value })}
              placeholder="Eyebrow"
              className="px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
            <input
              type="text"
              value={localOffer.heading}
              onChange={(e) => setLocalOffer({ ...localOffer, heading: e.target.value })}
              placeholder="Offer Heading"
              className="px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
            <input
              type="text"
              value={localOffer.subheading}
              onChange={(e) => setLocalOffer({ ...localOffer, subheading: e.target.value })}
              placeholder="Hindi Subheading"
              className="px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
            <input
              type="text"
              value={localOffer.buttonText}
              onChange={(e) => setLocalOffer({ ...localOffer, buttonText: e.target.value })}
              placeholder="Button Text"
              className="px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
            />
            <textarea
              rows={2}
              value={localOffer.offerNote}
              onChange={(e) => setLocalOffer({ ...localOffer, offerNote: e.target.value })}
              placeholder="Offer details..."
              className="md:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm resize-none"
            />
          </div>
        </div>
      )}

      {/* Sections Order & Visibility Editor */}
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#171313]">Page Sections</h3>
            <p className="text-xs text-[#554D4D]">
              Reorder sections, toggle visibility, edit text, or add custom sections.
            </p>
          </div>
          <button
            type="button"
            onClick={addCustomSection}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B50912] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Section
          </button>
        </div>

        <div className="space-y-3">
          {localPage.sections.map((sec, idx) => (
            <div
              key={sec.id}
              className={`p-4 rounded-2xl border transition-colors ${
                sec.visible
                  ? 'bg-[#FFF9EF]/70 border-[#171313]/12'
                  : 'bg-[#F3F0ED] border-dashed border-[#171313]/20 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold text-[#B50912]">
                  {idx + 1}. {sec.title || sec.key}
                  {!sec.visible ? ' (Hidden)' : ''}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move section up"
                    className="p-1.5 rounded-lg bg-white border border-[#171313]/15 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === localPage.sections.length - 1}
                    aria-label="Move section down"
                    className="p-1.5 rounded-lg bg-white border border-[#171313]/15 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLocalPage({
                        ...localPage,
                        sections: localPage.sections.map((s) =>
                          s.id === sec.id ? { ...s, visible: !s.visible } : s
                        ),
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#171313]/15 text-[11px] font-bold cursor-pointer"
                  >
                    {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {sec.visible ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLocalPage({
                        ...localPage,
                        sections: localPage.sections.filter((s) => s.id !== sec.id),
                      })
                    }
                    aria-label="Delete section"
                    className="p-1.5 rounded-lg bg-white border border-[#171313]/15 text-[#B50912] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={sec.title}
                  onChange={(e) =>
                    setLocalPage({
                      ...localPage,
                      sections: localPage.sections.map((s) =>
                        s.id === sec.id ? { ...s, title: e.target.value } : s
                      ),
                    })
                  }
                  placeholder="Section Title"
                  className="px-3 py-2 rounded-lg bg-white border border-[#171313]/15 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={sec.subtitle || ''}
                  onChange={(e) =>
                    setLocalPage({
                      ...localPage,
                      sections: localPage.sections.map((s) =>
                        s.id === sec.id ? { ...s, subtitle: e.target.value } : s
                      ),
                    })
                  }
                  placeholder="Subtitle"
                  className="px-3 py-2 rounded-lg bg-white border border-[#171313]/15 text-xs"
                />
                <textarea
                  rows={2}
                  value={sec.body || ''}
                  onChange={(e) =>
                    setLocalPage({
                      ...localPage,
                      sections: localPage.sections.map((s) =>
                        s.id === sec.id ? { ...s, body: e.target.value } : s
                      ),
                    })
                  }
                  placeholder="Section body content..."
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#171313]/15 text-xs resize-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Responsive Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#171313]/85 flex flex-col p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Live Page Preview"
        >
          <div className="max-w-6xl w-full mx-auto bg-[#171313] text-white px-4 py-3 rounded-t-2xl flex items-center justify-between border-b border-white/10">
            <span className="text-xs font-bold text-[#F7C928]">
              Draft Preview — {localPage.label}
            </span>
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'desktop', icon: Monitor },
                  { id: 'tablet', icon: Tablet },
                  { id: 'mobile', icon: Smartphone },
                ] as const
              ).map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreviewDevice(id)}
                  className={`p-2 rounded-lg cursor-pointer ${
                    previewDevice === id ? 'bg-[#B50912] text-[#F7C928]' : 'bg-white/10 text-white'
                  }`}
                  aria-label={`Preview ${id}`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview"
                className="ml-2 p-2 rounded-lg bg-white/10 hover:bg-[#B50912] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-w-6xl w-full mx-auto bg-[#241E1E] rounded-b-2xl p-4 flex justify-center">
            <div className={`w-full ${previewWidthClass} bg-white rounded-xl overflow-hidden shadow-2xl h-fit`}>
              <div className="royal-hero-bg text-white p-8 space-y-3 text-center">
                <p className="text-xs text-[#F7C928] font-bold">{localPage.englishHeading}</p>
                <h2 className="text-2xl sm:text-3xl font-extrabold">{localPage.mainHeading}</h2>
                <p className="text-sm text-[#FFE875]">{localPage.subheading}</p>
                <p className="text-xs text-white/85 max-w-lg mx-auto">{localPage.description}</p>
              </div>
              <div className="p-6 space-y-4">
                {localPage.sections
                  .filter((s) => s.visible)
                  .map((s) => (
                    <div key={s.id} className="p-4 rounded-xl bg-[#FFF9EF] border border-[#F7C928]/40">
                      <p className="text-[11px] font-bold text-[#B50912]">{s.subtitle}</p>
                      <h3 className="text-base font-extrabold text-[#171313]">{s.title}</h3>
                      {s.body && <p className="text-xs text-[#554D4D] mt-1">{s.body}</p>}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
