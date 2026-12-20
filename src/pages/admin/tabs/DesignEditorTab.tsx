import React, { useEffect, useState } from 'react';
import { RotateCcw, Save, Send } from 'lucide-react';
import { DEFAULT_DESIGN_SETTINGS } from '../../../data/cmsDefaults';
import type { DesignSettings } from '../../../types/cms';
import { cmsApi } from '../../../services/cmsApi';

interface DesignEditorTabProps {
  draftDesign: DesignSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const DesignEditorTab: React.FC<DesignEditorTabProps> = ({
  draftDesign,
  onRefresh,
  onNotify,
}) => {
  const [design, setDesign] = useState<DesignSettings>(draftDesign);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDesign(draftDesign);
  }, [draftDesign]);

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await cmsApi.saveDesignDraft(design);
      await onRefresh();
      onNotify('Design draft saved. Click Publish Theme to apply live.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save design draft.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      await cmsApi.saveDesignDraft(design);
      await cmsApi.publishDesign();
      await onRefresh();
      onNotify('Global theme published to the live website!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to publish theme.');
    } finally {
      setSaving(false);
    }
  };

  const previewRadius =
    design.borderRadius === 'sm' ? '6px' : design.borderRadius === 'md' ? '12px' : '20px';
  const previewBtnRadius =
    design.buttonStyle === 'pill' ? '9999px' : design.buttonStyle === 'rounded' ? '10px' : '2px';

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-[#171313]">Global Theme &amp; Layout Editor</h3>
          <p className="text-xs text-[#554D4D]">
            Official Rajveer Momos Royal Red &amp; Gold is set as the default identity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDesign(DEFAULT_DESIGN_SETTINGS)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#171313]/15 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Official Theme
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#B50912] text-[#B50912] text-xs font-bold cursor-pointer"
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
            Publish Theme
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-4">
            <h4 className="text-sm font-extrabold text-[#171313]">Colors &amp; Typography</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              {(
                [
                  { key: 'primaryColor', label: 'Primary (Royal Red)' },
                  { key: 'secondaryColor', label: 'Secondary (Gold)' },
                  { key: 'darkColor', label: 'Dark Surface' },
                  { key: 'backgroundColor', label: 'Page Background' },
                  { key: 'creamColor', label: 'Cream Highlight' },
                  { key: 'textColor', label: 'Body Text' },
                ] as const
              ).map(({ key, label }) => (
                <label key={key} className="space-y-1.5 block">
                  <span className="font-semibold text-[#241E1E]">{label}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={design[key]}
                      onChange={(e) => setDesign({ ...design, [key]: e.target.value })}
                      className="w-9 h-9 rounded-lg border border-[#171313]/15 cursor-pointer"
                    />
                    <span className="font-mono text-[11px]">{design[key]}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold mb-1">Heading Font</label>
                <select
                  value={design.headingFont}
                  onChange={(e) =>
                    setDesign({
                      ...design,
                      headingFont: e.target.value as DesignSettings['headingFont'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-xs bg-white"
                >
                  <option value="Poppins">Poppins</option>
                  <option value="Montserrat">Montserrat</option>
                  <option value="Playfair Display">Playfair Display</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Body Font</label>
                <select
                  value={design.bodyFont}
                  onChange={(e) =>
                    setDesign({ ...design, bodyFont: e.target.value as DesignSettings['bodyFont'] })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-xs bg-white"
                >
                  <option value="Roboto">Roboto</option>
                  <option value="DM Sans">DM Sans</option>
                  <option value="Manrope">Manrope</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Button Style</label>
                <select
                  value={design.buttonStyle}
                  onChange={(e) =>
                    setDesign({
                      ...design,
                      buttonStyle: e.target.value as DesignSettings['buttonStyle'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-xs bg-white"
                >
                  <option value="pill">Pill</option>
                  <option value="rounded">Rounded</option>
                  <option value="sharp">Sharp</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-4">
            <h4 className="text-sm font-extrabold text-[#171313]">Header &amp; Footer Settings</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Header CTA Button Text</label>
                <input
                  type="text"
                  value={design.headerCtaText}
                  onChange={(e) => setDesign({ ...design, headerCtaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Header Background Color</label>
                <input
                  type="color"
                  value={design.headerBgColor}
                  onChange={(e) => setDesign({ ...design, headerBgColor: e.target.value })}
                  className="w-full h-9 rounded-xl border border-[#171313]/15 cursor-pointer"
                />
              </div>
              <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={design.headerSticky}
                  onChange={(e) => setDesign({ ...design, headerSticky: e.target.checked })}
                />
                Keep Header Sticky on Scroll
              </label>
              <div className="sm:col-span-2 space-y-2">
                <span className="block text-xs font-bold">Navigation Link Labels</span>
                <div className="grid grid-cols-2 gap-2">
                  {design.navItems.map((nav, i) => (
                    <input
                      key={nav.path}
                      type="text"
                      value={nav.label}
                      onChange={(e) =>
                        setDesign({
                          ...design,
                          navItems: design.navItems.map((n, idx) =>
                            idx === i ? { ...n, label: e.target.value } : n
                          ),
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-[#171313]/15 text-xs"
                    />
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Footer Description</label>
                <textarea
                  rows={2}
                  value={design.footerDescription}
                  onChange={(e) => setDesign({ ...design, footerDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-xs resize-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Footer Copyright</label>
                <input
                  type="text"
                  value={design.footerCopyright}
                  onChange={(e) => setDesign({ ...design, footerCopyright: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#171313]/15 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Mini Preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-white rounded-2xl border border-[#171313]/10 p-5 space-y-4">
            <h4 className="text-sm font-extrabold text-[#171313]">Live Theme Preview</h4>
            <div
              className="overflow-hidden border border-[#171313]/15 shadow-md"
              style={{ borderRadius: previewRadius, backgroundColor: design.backgroundColor }}
            >
              <div
                className="px-4 py-3 flex items-center justify-between border-b"
                style={{ backgroundColor: design.headerBgColor }}
              >
                <span className="text-xs font-extrabold" style={{ color: design.primaryColor }}>
                  Rajveer Momos
                </span>
                <span
                  className="px-3 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: design.secondaryColor,
                    color: design.darkColor,
                    borderRadius: previewBtnRadius,
                  }}
                >
                  {design.headerCtaText}
                </span>
              </div>
              <div
                className="p-6 text-white space-y-2"
                style={{
                  background: `linear-gradient(135deg, ${design.primaryColor}, ${design.darkColor})`,
                }}
              >
                <p className="text-[11px] font-bold" style={{ color: design.secondaryColor }}>
                  100% शुद्ध एवं ताज़ा
                </p>
                <h5
                  className="text-lg font-extrabold"
                  style={{ fontFamily: `"${design.headingFont}", sans-serif` }}
                >
                  Welcome to Rajveer Momos
                </h5>
                <p
                  className="text-xs text-white/85"
                  style={{ fontFamily: `"${design.bodyFont}", sans-serif` }}
                >
                  Previewing your colors, fonts, corners, and button style.
                </p>
              </div>
              <div className="p-4" style={{ backgroundColor: design.creamColor }}>
                <p className="text-xs" style={{ color: design.textColor }}>
                  {design.footerDescription.slice(0, 90)}...
                </p>
              </div>
              <div
                className="px-4 py-3 text-[11px] text-white/80"
                style={{ backgroundColor: design.darkColor }}
              >
                {design.footerCopyright}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
